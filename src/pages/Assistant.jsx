import { useState } from 'react'

const starterPrompts = [
  'Make me a 7-day Cursor plan',
  'Explain prompt engineering simply',
  'Give me a Midjourney exercise',
]

function buildReply(prompt) {
  const lower = prompt.toLowerCase()

  if (lower.includes('cursor')) {
    return 'Start with three habits: ask Cursor to explain unfamiliar files, make small edits with Composer, and review every diff before accepting it. For today, refactor one component and write down what the AI changed.'
  }

  if (lower.includes('midjourney') || lower.includes('image')) {
    return 'Try this exercise: describe one product photo with subject, setting, lighting, camera angle, and style. Then make three variations where only one detail changes each time.'
  }

  if (lower.includes('plan') || lower.includes('7-day')) {
    return 'Here is a focused 7-day plan: Day 1 learn prompting basics, Day 2 use Cursor, Day 3 practice ChatGPT workflows, Day 4 research with Perplexity, Day 5 create images, Day 6 compare tools, Day 7 build a mini project.'
  }

  return 'Good question. I would turn that into a small exercise: define the outcome, pick the tool, write one clear prompt, test the result, then improve it once. That keeps the learning practical.'
}

function Assistant() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hi Karim. Pick a tool, goal, or lesson and I will help you practice it.' },
  ])
  const [input, setInput] = useState('')

  function sendMessage(message = input) {
    if (!message.trim()) return

    setMessages((current) => [
      ...current,
      { role: 'user', text: message },
      { role: 'ai', text: buildReply(message) },
    ])
    setInput('')
  }

  return (
    <main className="page-stack">
      <section className="page-intro">
        <p className="eyebrow">Assistant</p>
        <h2>Practice with a focused learning coach.</h2>
        <p>Use short, specific questions and turn every answer into a practical task.</p>
      </section>

      <section className="assistant-page panel">
        <div className="prompt-row">
          {starterPrompts.map((prompt) => (
            <button key={prompt} onClick={() => sendMessage(prompt)} type="button">
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat-window">
          {messages.map((message, index) => (
            <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
              <p>{message.text}</p>
            </div>
          ))}
        </div>

        <div className="chat-input">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
            placeholder="Ask about a tool, lesson, or project..."
          />
          <button className="primary-button compact" onClick={() => sendMessage()} type="button">
            Send
          </button>
        </div>
      </section>
    </main>
  )
}

export default Assistant
