import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { courses, tools } from './data'

const STORAGE_KEY = 'karim-ai-state-v1'
export const PENDING_NAME_KEY = 'karim-ai-pending-name'
export const XP_PER_LESSON = 50
export const XP_PER_LEVEL = 200

// local calendar day as YYYY-MM-DD (toISOString would shift it to UTC)
function dayKey(date = new Date()) {
  const d = new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return dayKey(d)
}

function seedState() {
  return {
    name: 'Karim Ait Ali',
    weeklyGoal: 5,
    xp: 420,
    completed: {
      'cursor-ai': [0, 1],
      chatgpt: [0],
    },
    // one entry per finished lesson or practice session, by day
    activity: [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(9), daysAgo(12), daysAgo(13)],
    savedTools: ['Cursor', 'Perplexity'],
    notes: [
      {
        id: 'welcome',
        title: 'My first prompt pattern',
        body: 'Role + goal + context + constraints + output format. Test it, then change one thing at a time.',
        course: 'chatgpt',
        updatedAt: Date.now(),
      },
    ],
    messages: [
      { role: 'ai', text: 'Hi. Pick a tool, goal, or lesson and I will help you practice it.' },
    ],
  }
}

// a brand-new account starts from zero
function emptyState(name = '') {
  return {
    ...seedState(),
    name,
    xp: 0,
    completed: {},
    activity: [],
    savedTools: [],
    notes: [],
  }
}

function loadDemoState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...seedState(), ...JSON.parse(raw) }
  } catch {
    // ignore broken storage and start fresh
  }
  return seedState()
}

// keep the saved document small: Firestore documents are limited to 1 MB
function toCloud(state) {
  return { ...state, messages: state.messages.slice(-60), updatedAt: Date.now() }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadDemoState)
  const [toast, setToast] = useState(null)
  // uid of the signed-in account, null in demo mode, undefined while Firebase is checking
  const [uid, setUid] = useState(undefined)
  const [ready, setReady] = useState(false)
  const [sync, setSync] = useState('local')
  const skipNextSave = useRef(true)

  // load the right data whenever the signed-in account changes
  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      setReady(false)
      skipNextSave.current = true

      if (!user) {
        setUid(null)
        setState(loadDemoState())
        setSync('local')
        setReady(true)
        return
      }

      setUid(user.uid)
      setSync('loading')
      const ref = doc(db, 'users', user.uid)
      try {
        const snap = await getDoc(ref)
        if (snap.exists()) {
          setState({ ...emptyState(), ...snap.data() })
        } else {
          const pendingName = sessionStorage.getItem(PENDING_NAME_KEY)
          const fresh = emptyState(user.displayName || pendingName || user.email?.split('@')[0] || '')
          await setDoc(ref, toCloud(fresh))
          setState(fresh)
        }
        sessionStorage.removeItem(PENDING_NAME_KEY)
        setSync('saved')
      } catch (err) {
        console.error('Could not load your data from Firestore', err)
        setState(emptyState(user.displayName || ''))
        setSync('error')
      }
      setReady(true)
    })
  }, [])

  // save every change: online for accounts, in this browser for the demo
  useEffect(() => {
    if (!ready) return
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }

    if (!uid) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      return
    }

    setSync('saving')
    setDoc(doc(db, 'users', uid), toCloud(state))
      .then(() => setSync('saved'))
      .catch((err) => {
        console.error('Could not save to Firestore', err)
        setSync('error')
      })
  }, [state, uid, ready])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = useCallback((text) => setToast({ text, id: Date.now() }), [])

  const update = useCallback((fn) => setState((current) => ({ ...current, ...fn(current) })), [])

  const actions = useMemo(
    () => ({
      completeLesson(slug, index) {
        if ((state.completed[slug] || []).includes(index)) return
        update((s) => ({
          completed: { ...s.completed, [slug]: [...(s.completed[slug] || []), index] },
          xp: s.xp + XP_PER_LESSON,
          activity: [...s.activity, dayKey()],
        }))
        notify(`Lesson complete · +${XP_PER_LESSON} XP`)
      },
      undoLesson(slug, index) {
        if (!(state.completed[slug] || []).includes(index)) return
        update((s) => ({
          completed: { ...s.completed, [slug]: (s.completed[slug] || []).filter((i) => i !== index) },
          xp: Math.max(0, s.xp - XP_PER_LESSON),
        }))
        notify('Lesson marked as not done')
      },
      toggleTool(name) {
        const saved = state.savedTools.includes(name)
        update((s) => ({
          savedTools: saved ? s.savedTools.filter((t) => t !== name) : [...s.savedTools, name],
        }))
        notify(saved ? `${name} removed from your stack` : `${name} added to your stack`)
      },
      saveNote(note) {
        update((s) => {
          const exists = s.notes.some((n) => n.id === note.id)
          const next = { ...note, updatedAt: Date.now() }
          return {
            notes: exists ? s.notes.map((n) => (n.id === note.id ? next : n)) : [next, ...s.notes],
          }
        })
        notify('Note saved')
      },
      deleteNote(id) {
        update((s) => ({ notes: s.notes.filter((n) => n.id !== id) }))
        notify('Note deleted')
      },
      addMessages(...messages) {
        update((s) => ({ messages: [...s.messages, ...messages] }))
      },
      clearChat() {
        update(() => ({ messages: seedState().messages }))
      },
      setProfile(patch) {
        update(() => patch)
        notify('Profile updated')
      },
      resetProgress() {
        setState({ ...emptyState(state.name), weeklyGoal: state.weeklyGoal })
        notify('Progress reset')
      },
      notify,
    }),
    [update, notify, state],
  )

  const derived = useMemo(() => buildDerived(state), [state])

  return (
    <StoreContext.Provider value={{ state, ...derived, actions, toast, ready, sync, signedIn: Boolean(uid) }}>
      {children}
    </StoreContext.Provider>
  )
}

function buildDerived(state) {
  const courseList = courses.map((course) => {
    const done = state.completed[course.slug] || []
    const currentIndex = course.lessons.findIndex((_, i) => !done.includes(i))
    const lessons = course.lessons.map((lesson, i) => ({
      ...lesson,
      status: done.includes(i) ? 'Complete' : i === currentIndex ? 'Current' : 'Locked',
    }))
    const progress = Math.round((done.length / course.lessons.length) * 100)
    return {
      ...course,
      lessons,
      progress,
      currentIndex,
      nextLesson: currentIndex === -1 ? 'Course complete' : course.lessons[currentIndex].title,
    }
  })

  const days = new Set(state.activity)
  let streak = 0
  // today counts if active; otherwise the streak can still be alive from yesterday
  for (let i = days.has(daysAgo(0)) ? 0 : 1; days.has(daysAgo(i)); i += 1) streak += 1

  const weekDays = new Set(Array.from({ length: 7 }, (_, i) => daysAgo(i)))
  const completedThisWeek = state.activity.filter((d) => weekDays.has(d)).length

  const counts = {}
  state.activity.forEach((d) => {
    counts[d] = (counts[d] || 0) + 1
  })
  const heatmap = Array.from({ length: 28 }, (_, i) => {
    const key = daysAgo(27 - i)
    return { key, count: counts[key] || 0 }
  })

  const lessonsDone = Object.values(state.completed).reduce((sum, list) => sum + list.length, 0)
  const level = Math.floor(state.xp / XP_PER_LEVEL) + 1
  const levelProgress = Math.round(((state.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100)

  const achievements = [
    { label: 'First Step', detail: 'Finish your first lesson', earned: lessonsDone >= 1 },
    { label: 'Prompt Builder', detail: 'Finish 5 lessons', earned: lessonsDone >= 5 },
    { label: 'Tool Explorer', detail: 'Save 3 tools to your stack', earned: state.savedTools.length >= 3 },
    { label: 'Consistent Learner', detail: 'Keep a 7-day streak', earned: streak >= 7 },
    { label: 'Note Taker', detail: 'Write 3 notes', earned: state.notes.length >= 3 },
    {
      label: 'Graduate',
      detail: 'Complete a full course',
      earned: courseList.some((c) => c.progress === 100),
    },
  ]

  return {
    courseList,
    tools,
    streak,
    completedThisWeek,
    heatmap,
    lessonsDone,
    level,
    levelProgress,
    achievements,
  }
}

export function useStore() {
  return useContext(StoreContext)
}
