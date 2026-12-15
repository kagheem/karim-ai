import { Link } from 'react-router-dom'
import { useStore } from '../store'

function heatLevel(count) {
  if (count >= 3) return 3
  return count
}

function Dashboard() {
  const { state, courseList, tools, streak, completedThisWeek, heatmap, lessonsDone, level, levelProgress } = useStore()

  const inProgress = courseList.filter((c) => c.progress > 0 && c.progress < 100)
  const activeCourse = inProgress.sort((a, b) => b.progress - a.progress)[0] || courseList.find((c) => c.progress < 100)
  const weeklyPercent = Math.min(100, Math.round((completedThisWeek / state.weeklyGoal) * 100))
  const savedTools = tools.filter((t) => state.savedTools.includes(t.name))
  const recentNotes = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)
  const todayKey = heatmap[heatmap.length - 1].key

  return (
    <main className="page">
      {activeCourse ? (
        <section className="hero">
          <div>
            <p className="eyebrow">Continue learning · {activeCourse.title}</p>
            <h2>{activeCourse.nextLesson}</h2>
            <p>{activeCourse.description}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to={`/courses/${activeCourse.slug}`}>
                Continue lesson
              </Link>
              <Link className="btn btn-outline" to="/assistant">
                Ask the assistant
              </Link>
            </div>
          </div>
          <div className="hero-metric">
            <strong>
              {activeCourse.progress}
              <small>%</small>
            </strong>
            <span>Course progress</span>
          </div>
        </section>
      ) : (
        <section className="hero">
          <div>
            <p className="eyebrow">All done</p>
            <h2>You finished every course.</h2>
            <p>Keep practising with the assistant or write up what you learned in your notes.</p>
          </div>
        </section>
      )}

      <section className="stats">
        <article className="stat accent">
          <p>Day streak</p>
          <strong>{streak}</strong>
          <span>{streak > 0 ? 'Keep the rhythm going' : 'Finish a lesson to start one'}</span>
        </article>
        <article className="stat">
          <p>Lessons done</p>
          <strong>{lessonsDone}</strong>
          <span>Across {courseList.filter((c) => c.progress > 0).length} courses</span>
        </article>
        <article className="stat">
          <p>Total XP</p>
          <strong>{state.xp}</strong>
          <span>
            Level {level} · {levelProgress}% to next
          </span>
        </article>
        <article className="stat">
          <p>Weekly goal</p>
          <strong>{weeklyPercent}%</strong>
          <span>
            {completedThisWeek} of {state.weeklyGoal} sessions
          </span>
        </article>
      </section>

      <section className="grid-2 wide-left">
        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Learning paths</p>
              <h2>My courses</h2>
            </div>
            <Link to="/courses">View all →</Link>
          </div>

          <div className="course-list">
            {courseList.map((course) => (
              <Link className="course-row" key={course.slug} to={`/courses/${course.slug}`}>
                <span className={`avatar ${course.progress === 100 ? 'done' : ''}`}>{course.initials}</span>
                <span>
                  <strong>{course.title}</strong>
                  <small>{course.nextLesson}</small>
                  <span className={`progress ${course === activeCourse ? 'red' : ''}`}>
                    <span style={{ width: `${course.progress}%` }} />
                  </span>
                </span>
                <span className="pct">{course.progress}%</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="page" style={{ gap: 20 }}>
          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Activity</p>
                <h2>Last 4 weeks</h2>
              </div>
            </div>
            <div className="heatmap" role="img" aria-label="Learning activity for the last 28 days">
              {heatmap.map((day) => (
                <span
                  className={`heat-cell ${day.key === todayKey ? 'today' : ''}`}
                  data-level={heatLevel(day.count)}
                  key={day.key}
                  title={`${day.key}: ${day.count} session${day.count === 1 ? '' : 's'}`}
                />
              ))}
            </div>
            <div className="heat-legend">
              <span>4 weeks ago</span>
              <span>Today</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">My stack</p>
                <h2>Saved tools</h2>
              </div>
              <Link to="/tools">Explore →</Link>
            </div>
            {savedTools.length ? (
              <div className="chips">
                {savedTools.map((tool) => (
                  <a className="chip" href={tool.url} target="_blank" rel="noreferrer" key={tool.name}>
                    {tool.name} ↗
                  </a>
                ))}
              </div>
            ) : (
              <p className="muted">No tools saved yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Notes</p>
            <h2>Recent notes</h2>
          </div>
          <Link to="/notes">All notes →</Link>
        </div>
        {recentNotes.length ? (
          <div className="card-grid">
            {recentNotes.map((note) => (
              <Link className="course-card" to={`/notes?id=${note.id}`} key={note.id}>
                <h3 style={{ fontSize: 17 }}>{note.title || 'Untitled'}</h3>
                <p>{note.body.slice(0, 120) || 'Empty note'}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            No notes yet. <Link className="red" to="/notes">Write your first one.</Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default Dashboard
