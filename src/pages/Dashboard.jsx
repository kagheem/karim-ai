import { Link } from 'react-router-dom'
import { useStore } from '../store'
import CountUp from '../components/CountUp'
import Steps from '../components/Steps'

const lessonsIn = (course) => Math.round((course.progress / 100) * course.lessons.length)

function heatLevel(count) {
  if (count >= 3) return 3
  return count
}

function Dashboard() {
  const { state, courseList, tools, streak, completedThisWeek, heatmap, lessonsDone, level, levelProgress } = useStore()

  const inProgress = courseList.filter((c) => c.progress > 0 && c.progress < 100)
  const activeCourse = inProgress.sort((a, b) => b.progress - a.progress)[0] || courseList.find((c) => c.progress < 100)
  const savedTools = tools.filter((t) => state.savedTools.includes(t.name))
  const recentNotes = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3)
  const totalLessons = courseList.reduce((sum, c) => sum + c.lessons.length, 0)
  const todayKey = heatmap[heatmap.length - 1].key

  return (
    <main className="page dash">
      {activeCourse ? (
        <section className="hero">
          <p>Next lesson in {activeCourse.title}</p>
          <h2>{activeCourse.nextLesson}</h2>
          <div className="hero-foot">
            <div className="hero-actions">
              <Link className="btn btn-primary" to={`/courses/${activeCourse.slug}`}>
                Continue lesson <span className="arrow">→</span>
              </Link>
              <Link className="btn btn-outline" to="/assistant">
                Ask the assistant
              </Link>
            </div>
            <div className="hero-progress">
              <p>
                {lessonsIn(activeCourse)} of {activeCourse.lessons.length} lessons done
              </p>
              <Steps total={activeCourse.lessons.length} done={lessonsIn(activeCourse)} />
            </div>
          </div>
        </section>
      ) : (
        <section className="hero">
          <p>All done</p>
          <h2>You finished every course</h2>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/assistant">
              Practise with the assistant
            </Link>
          </div>
        </section>
      )}

      <section className="stats on-dark">
        <article className="stat">
          <p>Day streak</p>
          <strong><CountUp value={streak} /></strong>
          <Steps total={7} done={Math.min(streak, 7)} />
          <small>{streak > 0 ? 'Keep it going today' : 'Finish a lesson to start one'}</small>
        </article>
        <article className="stat">
          <p>This week</p>
          <strong><CountUp value={completedThisWeek} />/{state.weeklyGoal}</strong>
          <Steps total={state.weeklyGoal} done={completedThisWeek} />
          <small>{completedThisWeek >= state.weeklyGoal ? 'Weekly goal reached' : 'Sessions towards your goal'}</small>
        </article>
        <article className="stat">
          <p>Lessons done</p>
          <strong><CountUp value={lessonsDone} /></strong>
          <span className="progress">
            <span style={{ transform: `scaleX(${lessonsDone / totalLessons})` }} />
          </span>
          <small>Out of {totalLessons}</small>
        </article>
        <article className="stat">
          <p>Total XP</p>
          <strong><CountUp value={state.xp} /></strong>
          <span className="progress">
            <span style={{ transform: `scaleX(${levelProgress / 100})` }} />
          </span>
          <small>
            {levelProgress}% of the way to level {level + 1}
          </small>
        </article>
      </section>

      <section className="grid-2 wide-left">
        <div>
          <div className="block-head">
            <h2>Your courses</h2>
            <Link to="/courses">See all</Link>
          </div>
          <div className="course-list">
            {courseList.map((course) => (
              <Link className="course-row" key={course.slug} to={`/courses/${course.slug}`}>
                <span>
                  <strong>{course.title}</strong>
                  <small>{course.nextLesson}</small>
                </span>
                <span className="pct">{course.progress}%</span>
                <Steps total={course.lessons.length} done={lessonsIn(course)} />
              </Link>
            ))}
          </div>
        </div>

        <div className="side-blocks">
          <div>
            <div className="block-head">
              <h2>Last 4 weeks</h2>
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

          <div>
            <div className="block-head">
              <h2>Saved tools</h2>
              <Link to="/tools">Find more</Link>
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

      <section className="notes-strip">
        <div className="block-head">
          <h2>Recent notes</h2>
          <Link to="/notes">All notes</Link>
        </div>
        {recentNotes.length ? (
          <div className="note-cards">
            {recentNotes.map((note) => (
              <Link className="note-card" to={`/notes?id=${note.id}`} key={note.id}>
                <h3>{note.title || 'Untitled'}</h3>
                <p>{note.body.slice(0, 120) || 'Empty note'}</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="note-card muted">
            No notes yet. <Link className="link-btn" to="/notes">Write your first one</Link>
          </p>
        )}
      </section>
    </main>
  )
}

export default Dashboard
