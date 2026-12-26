import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { coachPrompt, findModel, streamChat, warmUp } from '../ai'
import { useStore } from '../store'

const starterPrompts = [
  'Make me a 7-day learning plan',
  'Explain prompt engineering simply',
  'Give me a Midjourney exercise',
  'Which tool should I learn next?',
  'Quiz me on prompting',
]

// prewritten answers, used when Ollama is not available
function buildReply(prompt, { courseList, tools, state }) {
  const lower = prompt.toLowerCase()
  const next = courseList.find((c) => c.progress > 0 && c.progress < 100) || courseList.find((c) => c.progress < 100)

  if (lower.includes('quiz')) {
    return 'Quick quiz — answer in your own words, then send it back to me:\n\n1. What are the four parts of a strong prompt?\n2. Why give the AI an example of the output you want?\n3. What should you do when the first answer is almost right?\n\n(Hint: role + goal + context + format; examples remove guesswork; change one thing at a time and try again.)'
  }

  if (lower.includes('which tool') || lower.includes('learn next') || lower.includes('recommend')) {
    const unsaved = tools.filter((t) => !state.savedTools.includes(t.name))
    const pick = unsaved[0] || tools[0]
    return `Based on your progress, keep going with ${next ? next.title : 'a new course'}${next ? ` — your next lesson is "${next.nextLesson}"` : ''}.\n\nFor a new tool, try ${pick.name} (${pick.category}): ${pick.description}`
  }

  if (lower.includes('mini project') || lower.includes('project')) {
    return 'Mini project (about 1 hour):\n\n1. Pick a small real problem you have this week.\n2. Use the tool from this course to draft a solution.\n3. Improve the result twice, changing one thing each time.\n4. Write a short note: what worked, what did not, what you would do next time.'
  }

  if (lower.includes('cursor') || lower.includes('code') || lower.includes('debug')) {
    return 'Three habits for Cursor:\n\n• Ask it to explain an unfamiliar file before you change anything.\n• Make small edits with Composer and read every diff before accepting.\n• When debugging, paste the exact error and ask for the cause first, the fix second.\n\nToday: refactor one component and write down what the AI changed.'
  }

  if (lower.includes('midjourney') || lower.includes('image')) {
    return 'Exercise: describe one product photo using subject, setting, lighting, camera angle and style.\n\nThen make three variations where only ONE detail changes each time. Compare them and note which detail mattered most.'
  }

  if (lower.includes('perplexity') || lower.includes('research')) {
    return 'Research drill: pick a question you care about, ask Perplexity, then open two of the cited sources and check that they really say what the answer claims. Write a 5-line brief with the sources at the bottom.'
  }

  if (lower.includes('plan') || lower.includes('7-day') || lower.includes('week')) {
    return `A focused 7-day plan (goal: ${state.weeklyGoal} sessions):\n\nDay 1 — Prompting basics (ChatGPT)\nDay 2 — Code with Cursor\nDay 3 — Reusable prompt patterns\nDay 4 — Research with Perplexity\nDay 5 — Images with Midjourney\nDay 6 — Compare two tools on the same task\nDay 7 — Build a mini project and write a note about it`
  }

  if (lower.includes('prompt')) {
    return 'Prompt engineering, simply: tell the AI who to be, what you want, why, and what the answer should look like.\n\nTemplate:\n"You are a [role]. Help me [goal] for [audience]. Context: [details]. Reply as [format], under [length]."\n\nThen improve it one change at a time.'
  }

  if (lower.includes('claude')) {
    return 'Claude is great for long documents. Try this: paste a long article, ask for a 5-bullet summary, then ask "what is the weakest argument here and why?". That second question is where the real learning happens.'
  }

  return 'Good question. Turn it into a small exercise: define the outcome, pick the tool, write one clear prompt, test the result, then improve it once. That keeps the learning practical.\n\nTry asking me for a plan, a quiz, an exercise for a specific tool, or what to learn next.'
}

function Assistant() {
  const store = useStore()
  const { state, actions } = store
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  // checking, loading, ready, or offline (prewritten answers)
  const [ai, setAi] = useState({ status: 'checking', model: null })
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const chatRef = useRef(null)
  const handledQuery = useRef(null)
  const storeRef = useRef(store)
  storeRef.current = store
  const mounted = useRef(false)
  const answering = useRef(null)

  // find the model and load it as soon as the page opens, so the first answer comes sooner
  useEffect(() => {
    const controller = new AbortController()
    async function connect() {
      const model = await findModel()
      if (controller.signal.aborted) return
      setAi({ status: model ? 'loading' : 'offline', model })
      if (!model) return
      try {
        await warmUp(model, coachPrompt(storeRef.current), controller.signal)
        setAi({ status: 'ready', model })
      } catch {
        if (!controller.signal.aborted) setAi({ status: 'offline', model: null })
      }
    }
    connect()
    return () => controller.abort()
  }, [])

  // stop answering when the page is left (the timeout ignores React's double mount in development)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      setTimeout(() => {
        if (!mounted.current) answering.current?.abort()
      })
    }
  }, [])

  async function sendMessage(message = input) {
    const text = message.trim()
    if (!text || answering.current) return

    const controller = new AbortController()
    answering.current = controller
    const history = [...state.messages.slice(1), { role: 'user', text }]
    actions.addMessages({ role: 'user', text })
    setInput('')
    setTyping(true)

    let soFar = ''
    let answer = ''
    const model = ai.model || (await findModel())
    if (model) {
      try {
        answer = await streamChat({
          model,
          system: coachPrompt(storeRef.current),
          messages: history,
          signal: controller.signal,
          onText: (value) => {
            soFar = value
            setDraft(value)
          },
        })
        setAi({ status: 'ready', model })
      } catch (err) {
        // keep what was already written, whether it was stopped or cut off
        answer = soFar.trim()
        if (!controller.signal.aborted) {
          console.error('Ollama did not finish the answer', err)
          setAi({ status: 'offline', model: null })
          if (answer) storeRef.current.actions.notify('The answer was cut off')
        }
      }
    }

    answering.current = null
    if (!mounted.current) return
    if (!answer && !controller.signal.aborted) answer = buildReply(text, storeRef.current)
    if (answer) storeRef.current.actions.addMessages({ role: 'ai', text: answer })
    setDraft('')
    setTyping(false)
  }

  useEffect(() => {
    const q = params.get('q')
    if (q && handledQuery.current !== q) {
      handledQuery.current = q
      setParams({}, { replace: true })
      sendMessage(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [state.messages.length, typing])

  // follow the answer as it is written, unless the reader scrolled up
  useEffect(() => {
    const chat = chatRef.current
    if (draft && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 120) chat.scrollTop = chat.scrollHeight
  }, [draft])

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      actions.notify('Copied to clipboard')
    } catch {
      actions.notify('Could not copy')
    }
  }

  function saveAsNote(text) {
    const id = `n-${Date.now()}`
    actions.saveNote({ id, title: 'From the assistant', body: text, course: '' })
    navigate(`/notes?id=${id}`)
  }

  return (
    <main className="page">
      <section className="filter-bar">
        <div className="page-head">
          <p className="eyebrow">Assistant</p>
          <h2>Practice with a <em>focused coach.</em></h2>
          <p className={`ai-status ${ai.status}`} role="status">
            {ai.status === 'checking' && 'Looking for your AI model...'}
            {ai.status === 'loading' && `Starting ${ai.model}. This can take a minute or two.`}
            {ai.status === 'ready' && `Answers by ${ai.model}, running on this computer`}
            {ai.status === 'offline' && 'Your AI model is not connected, so you get short prepared answers.'}
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={actions.clearChat} type="button" disabled={typing || state.messages.length <= 1}>
          Clear chat
        </button>
      </section>

      <section className="panel chat-panel">
        <div className="chips">
          {starterPrompts.map((prompt) => (
            <button className="chip" key={prompt} onClick={() => sendMessage(prompt)} type="button" disabled={typing}>
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat" ref={chatRef} aria-live="polite" aria-busy={typing}>
          {state.messages.map((message, index) => (
            <div className={`msg ${message.role}`} key={`${message.role}-${index}`}>
              {message.text}
              {message.role === 'ai' && index > 0 && (
                <div className="msg-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => copy(message.text)} type="button">
                    Copy
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => saveAsNote(message.text)} type="button">
                    Save as note
                  </button>
                </div>
              )}
            </div>
          ))}
          {draft && <div className="msg ai">{draft}</div>}
          {typing && !draft && (
            <div className="typing" aria-label="Assistant is typing">
              <span />
              <span />
              <span />
            </div>
          )}
        </div>

        <form
          className="chat-input"
          onSubmit={(event) => {
            event.preventDefault()
            sendMessage()
          }}
        >
          <input
            className="input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about a tool, lesson, or project..."
            aria-label="Message"
          />
          {typing ? (
            <button className="btn btn-outline" onClick={() => answering.current?.abort()} type="button">
              Stop
            </button>
          ) : (
            <button className="btn btn-primary" type="submit" disabled={!input.trim()}>
              Send
            </button>
          )}
        </form>
      </section>
    </main>
  )
}

export default Assistant
