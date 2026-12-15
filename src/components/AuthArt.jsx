import { courses, tools } from '../data'
import Brand from './Brand'

function AuthArt({ title, accent, text }) {
  return (
    <section className="auth-art">
      <Brand />
      <div>
        <h1>
          {title} <span>{accent}</span>
        </h1>
        <p>{text}</p>
      </div>
      <div className="auth-stats">
        <span>
          <strong>{courses.length}</strong> courses
        </span>
        <span>
          <strong>{tools.length}</strong> tools
        </span>
        <span>
          <strong>24/7</strong> assistant
        </span>
      </div>
    </section>
  )
}

export default AuthArt
