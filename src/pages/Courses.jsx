import { useState } from 'react'
import { Link } from 'react-router-dom'
import Steps from '../components/Steps'
import { useStore } from '../store'

const statusFilters = ['All', 'In progress', 'Not started', 'Completed']

function matchesStatus(course, status) {
  if (status === 'In progress') return course.progress > 0 && course.progress < 100
  if (status === 'Not started') return course.progress === 0
  if (status === 'Completed') return course.progress === 100
  return true
}

function Courses() {
  const { courseList } = useStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')

  const q = query.trim().toLowerCase()
  const visible = courseList.filter(
    (course) =>
      matchesStatus(course, status) &&
      (!q || `${course.title} ${course.category} ${course.description}`.toLowerCase().includes(q)),
  )

  return (
    <main className="page">
      <section className="page-head big">
        <h2>Pick a course</h2>
        <p>Short lessons with practical exercises. Finish one to unlock the next.</p>
      </section>

      <div className="filter-bar">
        <div className="chips">
          {statusFilters.map((filter) => (
            <button
              className={`chip ${status === filter ? 'active' : ''}`}
              key={filter}
              onClick={() => setStatus(filter)}
              type="button"
            >
              {filter}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Search courses..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search courses"
        />
      </div>

      {visible.length ? (
        <section className="course-index">
          {visible.map((course, i) => (
            <Link className="course-line" key={course.slug} to={`/courses/${course.slug}`} style={{ '--i': i }}>
              <div>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
              </div>
              <div className="course-side">
                <span>
                  {course.difficulty}, {course.duration}
                </span>
                <Steps total={course.lessons.length} done={Math.round((course.progress / 100) * course.lessons.length)} />
                <b>
                  <span>{course.progress === 0 ? 'Start' : course.progress === 100 ? 'Review' : 'Continue'} →</span>
                  <span>{course.progress === 0 ? `${course.lessons.length} lessons` : `${course.progress}%`}</span>
                </b>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <div className="empty">No courses match that search.</div>
      )}
    </main>
  )
}

export default Courses
