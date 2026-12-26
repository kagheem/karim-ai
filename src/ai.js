// Talks to Ollama, which runs the AI model on this computer.
// To use an online AI service later, replace the functions in this file.

const OLLAMA_URL = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434'
const PREFERRED_MODEL = import.meta.env.VITE_OLLAMA_MODEL || ''
const KEEP_LOADED = '30m'
const CONTEXT_SIZE = 8192 // must be the same in every call, or Ollama reloads the model
const HISTORY = 12

// Visitors of an online version have no Ollama, so only look for it when developing.
const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)

function post(path, body, signal) {
  return fetch(`${OLLAMA_URL}${path}`, { method: 'POST', body: JSON.stringify(body), signal })
}

// the name of the installed model to use, or null when Ollama is not available
export async function findModel() {
  if (!isLocal) return null
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(3000) })
    if (!response.ok) return null
    const names = (await response.json()).models.map((m) => m.name)
    return names.find((name) => name === PREFERRED_MODEL) || names.find((name) => !name.includes('embed')) || null
  } catch {
    return null
  }
}

// Loads the model and makes it write one word. The very first word after a start can
// take a minute, so this happens before the learner asks anything.
export async function warmUp(model, system, signal) {
  const response = await post(
    '/api/chat',
    {
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: 'Hi' },
      ],
      stream: false,
      think: false,
      keep_alive: KEEP_LOADED,
      options: { num_ctx: CONTEXT_SIZE, num_predict: 1 },
    },
    signal,
  )
  if (!response.ok) throw new Error(`Ollama answered ${response.status}`)
}

export function coachPrompt({ state, courseList, streak, level }) {
  const courses = courseList
    .map((c) => `- ${c.title} (${c.difficulty}): ${c.progress}% done, next lesson: ${c.nextLesson}`)
    .join('\n')

  return `You are the coach inside Karim.ai, an app where beginners learn to use AI tools.

How to answer:
- Be friendly, concrete and brief: under 150 words unless asked for more.
- Use simple words. Give one practical thing to try when it helps.
- Write plain text. Use short paragraphs or numbered lines, no Markdown symbols and no tables.
- Reply in the language the learner writes in.
- If you are not sure about something, say so. Never invent facts, features or links.

About this learner:
Name: ${state.name || 'unknown'}
Level ${level}, ${streak}-day streak, goal of ${state.weeklyGoal} sessions a week
Saved tools: ${state.savedTools.join(', ') || 'none'}
Courses in the app:
${courses}`
}

// models add a little Markdown even when asked not to; the chat shows plain text
function tidy(text) {
  return text.replace(/\*\*(\S(?:[^\n]*?\S)?)\*\*/g, '$1').replace(/^#{1,6} /gm, '')
}

// calls onText with the whole answer so far, and returns the finished answer
export async function streamChat({ model, system, messages, onText, signal }) {
  const history = messages
    .slice(-HISTORY)
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))

  const response = await post(
    '/api/chat',
    {
      model,
      messages: [{ role: 'system', content: system }, ...history],
      think: false,
      keep_alive: KEEP_LOADED,
      options: { num_ctx: CONTEXT_SIZE, num_predict: 900 },
    },
    signal,
  )
  if (!response.ok) throw new Error(`Ollama answered ${response.status}`)

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let waiting = ''
  let answer = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    // one JSON object per line; the last line may still be incomplete
    const lines = (waiting + value).split('\n')
    waiting = lines.pop()
    for (const line of lines) {
      if (!line.trim()) continue
      const part = JSON.parse(line)
      if (part.error) throw new Error(part.error)
      answer += part.message?.content || ''
    }
    if (answer) onText(tidy(answer))
  }
  if (!answer.trim()) throw new Error('The model sent an empty answer')
  return tidy(answer).trim()
}
