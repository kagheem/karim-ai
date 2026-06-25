import { Link, Navigate, useParams } from 'react-router-dom'
import { courses } from '../data'

function CourseDetail() {
  const { slug } = useParams()
  const course = courses.find((item) => item.slug === slug)

  if (!course) return <Navigate to="/courses" replace />

  return (
    <main className="page-stack">
      <section className="course-hero">
        <div>
          <Link className="text-link" to="/courses">Back to courses</Link>
          <p className="eyebrow">{course.category} course</p>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="meta-row wide">
            <span>{course.difficulty}</span>
            <span>{course.duration}</span>
            <span>{course.progress}% complete</span>
          </div>
        </div>
        <span className="course-avatar hero-avatar" style={{ background: course.accent }}>{course.initials}</span>
      </section>

      <section className="detail-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Lesson plan</p>
              <h2>Course outline</h2>
            </div>
            <button className="primary-button compact" type="button">Start next</button>
          </div>

          <div className="lesson-list">
            {course.lessons.map((lesson, index) => (
              <article className={`lesson-row ${lesson.status.toLowerCase()}`} key={lesson.title}>
                <span>{index + 1}</span>
                <div>
                  <strong>{lesson.title}</strong>
                  <p>{lesson.length} lesson</p>
                </div>
                <em>{lesson.status}</em>
              </article>
            ))}
          </div>
        </div>

        <aside className="panel focus-panel">
          <p className="eyebrow">Next exercise</p>
          <h2>{course.nextLesson}</h2>
          <p>Watch the lesson, complete one guided task, then ask the assistant to review your result.</p>
          <Link className="secondary-button compact" to="/assistant">Practice with assistant</Link>
        </aside>
      </section>
    </main>
  )
}

export default CourseDetail
