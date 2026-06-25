import { Link } from 'react-router-dom'
import { courses, learner, tools } from '../data'

function Dashboard() {
  const activeCourse = courses.find((course) => course.progress > 0 && course.progress < 100)
  const weeklyPercent = Math.round((learner.completedThisWeek / learner.weeklyGoal) * 100)

  return (
    <main className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Continue learning</p>
          <h2>{activeCourse.nextLesson}</h2>
          <p>{activeCourse.description}</p>
          <div className="hero-actions">
            <Link className="primary-button compact" to={`/courses/${activeCourse.slug}`}>
              Continue lesson
            </Link>
            <Link className="secondary-button compact" to="/assistant">
              Ask assistant
            </Link>
          </div>
        </div>
        <div className="hero-metric">
          <span>{activeCourse.progress}%</span>
          <p>{activeCourse.title} progress</p>
        </div>
      </section>

      <section className="stat-grid">
        <article className="metric-card">
          <p>Day streak</p>
          <strong>{learner.streak}</strong>
          <span>Keep the rhythm going</span>
        </article>
        <article className="metric-card">
          <p>Courses started</p>
          <strong>3</strong>
          <span>Out of {courses.length} available</span>
        </article>
        <article className="metric-card">
          <p>Total XP</p>
          <strong>{learner.xp}</strong>
          <span>Level {learner.level} learner</span>
        </article>
        <article className="metric-card">
          <p>Weekly goal</p>
          <strong>{weeklyPercent}%</strong>
          <span>{learner.completedThisWeek} of {learner.weeklyGoal} sessions</span>
        </article>
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Learning paths</p>
              <h2>My courses</h2>
            </div>
            <Link to="/courses">View all</Link>
          </div>

          <div className="course-list">
            {courses.map((course) => (
              <Link className="course-row" key={course.slug} to={`/courses/${course.slug}`}>
                <span className="course-avatar" style={{ background: course.accent }}>{course.initials}</span>
                <span className="course-copy">
                  <strong>{course.title}</strong>
                  <small>{course.description}</small>
                  <span className="progress-track">
                    <span style={{ width: `${course.progress}%`, background: course.accent }} />
                  </span>
                </span>
                <span className="course-progress">{course.progress}%</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tool stack</p>
              <h2>Recommended tools</h2>
            </div>
            <Link to="/tools">Explore</Link>
          </div>

          <div className="tool-grid compact-tools">
            {tools.slice(0, 4).map((tool) => (
              <article className="tool-card" key={tool.name}>
                <span className="tool-dot" style={{ background: tool.accent }} />
                <h3>{tool.name}</h3>
                <p>{tool.category}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="panel assistant-preview">
        <div>
          <p className="eyebrow">AI learning assistant</p>
          <h2>Get unstuck without leaving the course.</h2>
          <p>Ask for examples, practice tasks, tool comparisons, or a short plan for what to learn next.</p>
        </div>
        <Link className="primary-button compact" to="/assistant">
          Open assistant
        </Link>
      </section>
    </main>
  )
}

export default Dashboard
