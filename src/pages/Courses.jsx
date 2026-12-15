import { useState } from 'react'
import { Link } from 'react-router-dom'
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
      <section className="page-head">
        <p className="eyebrow">Courses</p>
        <h2>Choose what to learn next.</h2>
        <p>Short lessons, practical exercises, and a clear next step. Finish a lesson to unlock the one after it.</p>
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
        <section className="card-grid">
          {visible.map((course) => (
            <Link className="course-card" key={course.slug} to={`/courses/${course.slug}`}>
              <div className="card-top">
                <span className={`avatar lg ${course.progress === 100 ? 'done' : ''}`}>{course.initials}</span>
                <span className={`pill ${course.progress === 100 ? 'red' : ''}`}>
                  {course.progress === 100 ? 'Completed' : course.category}
                </span>
              </div>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <div className="meta">
                <span>{course.difficulty}</span>
                <span>{course.duration}</span>
                <span>{course.lessons.length} lessons</span>
              </div>
              <span className={`progress ${course.progress > 0 && course.progress < 100 ? 'red' : ''}`}>
                <span style={{ width: `${course.progress}%` }} />
              </span>
              <div className="card-foot">
                <span>{course.progress}% complete</span>
                <span className="red">{course.progress === 0 ? 'Start →' : course.progress === 100 ? 'Review →' : 'Continue →'}</span>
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
