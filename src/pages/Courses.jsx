import { Link } from 'react-router-dom'
import { courses } from '../data'

function Courses() {
  return (
    <main className="page-stack">
      <section className="page-intro">
        <p className="eyebrow">Courses</p>
        <h2>Choose what to learn next.</h2>
        <p>Each course is built around short lessons, practical exercises, and a clear next step.</p>
      </section>

      <section className="card-grid">
        {courses.map((course) => (
          <Link className="course-card" key={course.slug} to={`/courses/${course.slug}`}>
            <div className="course-card-top">
              <span className="course-avatar large" style={{ background: course.accent }}>{course.initials}</span>
              <span className="pill">{course.category}</span>
            </div>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <div className="meta-row">
              <span>{course.difficulty}</span>
              <span>{course.duration}</span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${course.progress}%`, background: course.accent }} />
            </div>
            <strong>{course.progress}% complete</strong>
          </Link>
        ))}
      </section>
    </main>
  )
}

export default Courses
