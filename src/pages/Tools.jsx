import { tools } from '../data'

function Tools() {
  return (
    <main className="page-stack">
      <section className="page-intro">
        <p className="eyebrow">AI tools</p>
        <h2>Build your practical AI stack.</h2>
        <p>Browse tools by use case, learn what each one is best for, and connect them to a course path.</p>
      </section>

      <section className="tool-library">
        {tools.map((tool) => (
          <article className="tool-card library-card" key={tool.name}>
            <div className="tool-card-head">
              <span className="tool-dot" style={{ background: tool.accent }} />
              <span className="pill">{tool.category}</span>
            </div>
            <h3>{tool.name}</h3>
            <p>{tool.description}</p>
            <div className="meta-row">
              <span>{tool.difficulty}</span>
              <button type="button">Save tool</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default Tools
