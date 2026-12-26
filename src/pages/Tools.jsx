import { useState } from 'react'
import { useStore } from '../store'

function Tools() {
  const { tools, state, actions } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = ['All', 'Saved', ...new Set(tools.map((t) => t.category))]
  const q = query.trim().toLowerCase()
  const visible = tools.filter((tool) => {
    const saved = state.savedTools.includes(tool.name)
    if (category === 'Saved' && !saved) return false
    if (category !== 'All' && category !== 'Saved' && tool.category !== category) return false
    return !q || `${tool.name} ${tool.category} ${tool.description}`.toLowerCase().includes(q)
  })

  return (
    <main className="page">
      <section className="page-head">
        <p className="eyebrow">AI tools</p>
        <h2>Build your <em>AI stack.</em></h2>
        <p>
          Browse tools by use case and save the ones you use. You have <b className="red">{state.savedTools.length}</b> in
          your stack.
        </p>
      </section>

      <div className="filter-bar">
        <div className="chips">
          {categories.map((c) => (
            <button className={`chip ${category === c ? 'active' : ''}`} key={c} onClick={() => setCategory(c)} type="button">
              {c}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Search tools..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search tools"
        />
      </div>

      {visible.length ? (
        <section className="card-grid">
          {visible.map((tool, i) => {
            const saved = state.savedTools.includes(tool.name)
            return (
              <article className={`tool-card ${saved ? 'saved' : ''}`} key={tool.name} style={{ '--i': i }}>
                <div className="card-top">
                  <span className="pill">{tool.category}</span>
                  {saved && <span className="pill red">In stack</span>}
                </div>
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
                <div className="meta">
                  <span>{tool.difficulty}</span>
                </div>
                <div className="tool-actions">
                  <button
                    className={`btn btn-sm ${saved ? 'btn-outline' : 'btn-white'}`}
                    onClick={() => actions.toggleTool(tool.name)}
                    type="button"
                    aria-pressed={saved}
                  >
                    {saved ? 'Remove' : 'Save to stack'}
                  </button>
                  <a className="btn btn-sm btn-outline" href={tool.url} target="_blank" rel="noreferrer">
                    Visit ↗
                  </a>
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        <div className="empty">{category === 'Saved' ? 'You have not saved any tools yet.' : 'No tools match that search.'}</div>
      )}
    </main>
  )
}

export default Tools
