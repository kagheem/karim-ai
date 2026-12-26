import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useStore, XP_PER_LESSON } from '../store'

function CourseDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { courseList, actions } = useStore()
  const course = courseList.find((item) => item.slug === slug)

  if (!course) return <Navigate to="/courses" replace />

  const finished = course.currentIndex === -1
  const nextCourse = courseList.find((c) => c.slug !== course.slug && c.progress < 100)

  function practice() {
    const prompt = finished
      ? `I finished the ${course.title} course. Give me a mini project to practice it.`
      : `Give me a practice exercise for "${course.nextLesson}" in ${course.title}.`
    navigate(`/assistant?q=${encodeURIComponent(prompt)}`)
  }

  return (
    <main className="page">
      <Link className="back-link" to="/courses">
        ← Back to courses
      </Link>

      <section className="course-hero">
        <div className="page-head">
          <p className="eyebrow">{course.category} course</p>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="meta">
            <span>{course.difficulty}</span>
            <span>{course.duration}</span>
            <span>{course.lessons.length} lessons</span>
          </div>
        </div>
        <div className="ring" style={{ '--p': course.progress }}>
          <span>{course.progress}%</span>
        </div>
      </section>

      <section className="grid-2 wide-left">
        <div className="panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Lesson plan</p>
              <h2>Course outline</h2>
            </div>
          </div>

          <div className="lesson-list">
            {course.lessons.map((lesson, index) => (
              <article className={`lesson ${lesson.status.toLowerCase()}`} key={lesson.title} style={{ '--i': index }}>
                <span className="lesson-num">{lesson.status === 'Complete' ? '✓' : index + 1}</span>
                <div>
                  <strong>{lesson.title}</strong>
                  <p>
                    {lesson.length} · {lesson.status}
                  </p>
                </div>
                {lesson.status === 'Current' && (
                  <button className="btn btn-primary btn-sm" onClick={() => actions.completeLesson(course.slug, index)} type="button">
                    Mark done
                  </button>
                )}
                {lesson.status === 'Complete' && (
                  <button className="btn btn-ghost btn-sm" onClick={() => actions.undoLesson(course.slug, index)} type="button">
                    Undo
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>

        <aside className="panel focus-panel">
          {finished ? (
            <>
              <div className="done-banner">
                <p className="eyebrow" style={{ margin: 0 }}>Course complete</p>
                <strong>You finished {course.title}.</strong>
              </div>
              <p>Lock it in with a small project, then move on to your next course.</p>
              <button className="btn btn-white" onClick={practice} type="button">
                Get a mini project
              </button>
              {nextCourse && (
                <Link className="btn btn-outline" to={`/courses/${nextCourse.slug}`}>
                  Next: {nextCourse.title}
                </Link>
              )}
            </>
          ) : (
            <>
              <p className="eyebrow">Next exercise</p>
              <h2>{course.nextLesson}</h2>
              <p>
                Watch the lesson, complete one guided task, then mark it done to earn {XP_PER_LESSON} XP and unlock the next
                lesson.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => actions.completeLesson(course.slug, course.currentIndex)}
                type="button"
              >
                Complete lesson · +{XP_PER_LESSON} XP <span className="arrow">→</span>
              </button>
              <button className="btn btn-outline" onClick={practice} type="button">
                Practice with the assistant
              </button>
              <Link className="btn btn-ghost" to={`/notes?new=1&course=${course.slug}`}>
                + Take a note
              </Link>
            </>
          )}
        </aside>
      </section>
    </main>
  )
}

export default CourseDetail
