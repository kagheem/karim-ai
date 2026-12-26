import { useState } from 'react'
import { updateProfile } from 'firebase/auth'
import { auth } from '../firebase'
import { useStore, XP_PER_LEVEL } from '../store'

function initials(name) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'K'
  )
}

function Profile() {
  const { state, courseList, achievements, level, levelProgress, streak, lessonsDone, actions } = useStore()
  const [name, setName] = useState(auth.currentUser?.displayName || state.name)
  const [goal, setGoal] = useState(state.weeklyGoal)
  const email = auth.currentUser?.email
  const earned = achievements.filter((a) => a.earned).length

  async function saveProfile(event) {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return
    if (auth.currentUser) {
      try {
        await updateProfile(auth.currentUser, { displayName: clean })
      } catch {
        // keep the local name even if the online update fails
      }
    }
    actions.setProfile({ name: clean, weeklyGoal: Math.min(14, Math.max(1, Number(goal) || 1)) })
  }

  function reset() {
    if (window.confirm('Reset all progress, XP, saved tools and notes? This cannot be undone.')) {
      actions.resetProgress()
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'karim-ai-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="page">
      <section className="profile-hero">
        <div className="avatar-xl">{initials(state.name)}</div>
        <div>
          <p className="eyebrow">Learner profile</p>
          <h2>{state.name}</h2>
          <p>
            Level {level} · {state.xp} XP · {streak}-day streak · {lessonsDone} lessons done
            {email ? ` · ${email}` : ' · Demo mode'}
          </p>
          <div className="level-bar">
            <span className="progress red">
              <span style={{ transform: `scaleX(${levelProgress / 100})` }} />
            </span>
            <small>
              {XP_PER_LEVEL - (state.xp % XP_PER_LEVEL)} XP to level {level + 1}
            </small>
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Achievements</p>
              <h2>
                Badges <span className="muted">· {earned}/{achievements.length}</span>
              </h2>
            </div>
          </div>
          <div className="badge-grid">
            {achievements.map((a, i) => (
              <article className={`badge ${a.earned ? 'earned' : ''}`} key={a.label} style={{ '--i': i }}>
                <strong>{a.label}</strong>
                <p>{a.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Progress</p>
              <h2>Current paths</h2>
            </div>
          </div>
          <div className="course-list">
            {courseList.map((course) => (
              <article className="course-row" key={course.slug}>
                <span className={`avatar ${course.progress === 100 ? 'done' : ''}`}>{course.initials}</span>
                <span>
                  <strong>{course.title}</strong>
                  <small>{course.nextLesson}</small>
                  <span className="progress">
                    <span style={{ transform: `scaleX(${course.progress / 100})` }} />
                  </span>
                </span>
                <span className="pct">{course.progress}%</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="grid-2">
        <form className="panel" onSubmit={saveProfile}>
          <div className="panel-head">
            <div>
              <p className="eyebrow">Settings</p>
              <h2>Edit profile</h2>
            </div>
          </div>
          <div className="field">
            <label htmlFor="profile-name">Display name</label>
            <input id="profile-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="profile-goal">Weekly goal (sessions)</label>
            <input
              id="profile-goal"
              className="input"
              type="number"
              min="1"
              max="14"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />
          </div>
          <button className="btn btn-white" type="submit">
            Save changes
          </button>
        </form>

        <div className="panel danger-zone">
          <p className="eyebrow">Your data</p>
          <h2>Export or reset</h2>
          <p>Your progress is saved in this browser. Download a copy, or start over from zero.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={exportData} type="button">
              Download my data
            </button>
            <button className="btn btn-danger" onClick={reset} type="button">
              Reset progress
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Profile
