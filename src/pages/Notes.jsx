import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../store'

function formatDate(ts) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function emptyNote(course = '') {
  return { id: `n-${Date.now()}`, title: '', body: '', course }
}

function Notes() {
  const { state, courseList, actions } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState(null)

  const notes = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt)

  // open a note from the URL (?id=...) or start a new one (?new=1&course=...)
  useEffect(() => {
    const id = params.get('id')
    if (params.get('new')) {
      setDraft(emptyNote(params.get('course') || ''))
      setParams({}, { replace: true })
    } else if (id) {
      const found = state.notes.find((n) => n.id === id)
      if (found) setDraft(found)
      setParams({}, { replace: true })
    } else if (!draft && notes[0]) {
      setDraft(notes[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const q = query.trim().toLowerCase()
  const visible = notes.filter((n) => !q || `${n.title} ${n.body}`.toLowerCase().includes(q))
  const saved = draft && state.notes.find((n) => n.id === draft.id)
  const dirty = draft && (!saved || saved.title !== draft.title || saved.body !== draft.body || saved.course !== draft.course)
  const courseName = (slug) => courseList.find((c) => c.slug === slug)?.title

  function save() {
    if (!draft.title.trim() && !draft.body.trim()) return
    actions.saveNote({ ...draft, title: draft.title.trim() || 'Untitled' })
    setDraft((d) => ({ ...d, title: d.title.trim() || 'Untitled' }))
  }

  function remove() {
    if (saved && !window.confirm('Delete this note? This cannot be undone.')) return
    if (saved) actions.deleteNote(draft.id)
    setDraft(notes.find((n) => n.id !== draft.id) || null)
  }

  return (
    <main className="page">
      <section className="filter-bar">
        <div className="page-head">
          <p className="eyebrow">Notes</p>
          <h2>Write down <em>what you learn.</em></h2>
        </div>
        <button className="btn btn-primary" onClick={() => setDraft(emptyNote())} type="button">
          + New note
        </button>
      </section>

      <section className="notes-layout">
        <div className="panel">
          <input
            className="input"
            type="search"
            placeholder="Search notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search notes"
          />
          <div className="note-list">
            {visible.map((note) => (
              <button
                className={`note-item ${draft?.id === note.id ? 'active' : ''}`}
                key={note.id}
                onClick={() => setDraft(note)}
                type="button"
              >
                <strong>{note.title || 'Untitled'}</strong>
                <small>
                  {formatDate(note.updatedAt)}
                  {note.course && courseName(note.course) ? ` · ${courseName(note.course)}` : ''}
                </small>
              </button>
            ))}
            {!visible.length && <p className="muted" style={{ padding: 8 }}>{q ? 'No matching notes.' : 'No notes yet.'}</p>}
          </div>
        </div>

        {draft ? (
          <div className="panel note-editor">
            <input
              className="note-title"
              placeholder="Note title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              aria-label="Note title"
            />
            <select
              value={draft.course}
              onChange={(e) => setDraft({ ...draft, course: e.target.value })}
              aria-label="Linked course"
            >
              <option value="">No linked course</option>
              {courseList.map((c) => (
                <option value={c.slug} key={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
            <textarea
              className="textarea"
              placeholder="What did you learn? What will you try next?"
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                  e.preventDefault()
                  save()
                }
              }}
              aria-label="Note text"
            />
            <div className="editor-actions">
              <button className="btn btn-danger btn-sm" onClick={remove} type="button">
                {saved ? 'Delete' : 'Discard'}
              </button>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <small className="muted">{dirty ? 'Unsaved changes · Ctrl+S' : 'Saved'}</small>
                <button className="btn btn-white btn-sm" onClick={save} type="button" disabled={!dirty}>
                  Save note
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty">Pick a note on the left, or create a new one.</div>
        )}
      </section>
    </main>
  )
}

export default Notes
