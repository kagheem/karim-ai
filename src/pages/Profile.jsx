import { achievements, courses, learner } from '../data'

function Profile() {
  return (
    <main className="page-stack">
      <section className="profile-hero">
        <div className="profile-avatar">KA</div>
        <div>
          <p className="eyebrow">Learner profile</p>
          <h2>{learner.name}</h2>
          <p>Level {learner.level} learner with {learner.xp} XP and a {learner.streak}-day streak.</p>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Progress</p>
              <h2>Current paths</h2>
            </div>
          </div>
          <div className="course-list">
            {courses.map((course) => (
              <article className="course-row static" key={course.slug}>
                <span className="course-avatar" style={{ background: course.accent }}>{course.initials}</span>
                <span className="course-copy">
                  <strong>{course.title}</strong>
                  <small>{course.nextLesson}</small>
                  <span className="progress-track">
                    <span style={{ width: `${course.progress}%`, background: course.accent }} />
                  </span>
                </span>
                <span className="course-progress">{course.progress}%</span>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Achievements</p>
              <h2>Recent badges</h2>
            </div>
          </div>
          <div className="achievement-list">
            {achievements.map((achievement) => (
              <article key={achievement.label}>
                <strong>{achievement.label}</strong>
                <p>{achievement.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Profile
