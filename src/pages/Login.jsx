import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin() {
    if (!email || !password) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await signInWithEmailAndPassword(auth, email, password)
      sessionStorage.removeItem('karim-ai-demo')
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/user-not-found') setError('No account found with this email.')
      else if (err.code === 'auth/wrong-password') setError('Incorrect password.')
      else if (err.code === 'auth/invalid-email') setError('Invalid email address.')
      else setError('Login failed. Please try again.')
    }

    setLoading(false)
  }

  function enterDemo() {
    sessionStorage.setItem('karim-ai-demo', 'true')
    navigate('/dashboard')
  }

  return (
    <main className="auth-page">
      <section className="auth-art">
        <div className="brand-lockup">
          <span className="brand-mark">K</span>
          <span>
            Karim<span>.ai</span>
          </span>
        </div>
        <h1>Learn the AI tools people actually use.</h1>
        <p>Courses, practice prompts, progress tracking, and a focused assistant in one clean workspace.</p>
        <div className="auth-stats">
          <span><strong>4</strong> courses</span>
          <span><strong>6</strong> tools</span>
          <span><strong>420</strong> XP</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="mobile-brand brand-lockup">
          <span className="brand-mark">K</span>
          <span>
            Karim<span>.ai</span>
          </span>
        </div>
        <h2>Welcome back</h2>
        <p>Log in to continue your AI learning path.</p>

        <div className="field-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" onClick={handleLogin} disabled={loading} type="button">
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <button className="secondary-button" onClick={enterDemo} type="button">
          Explore demo workspace
        </button>

        <p className="auth-switch">
          Don't have an account?{' '}
          <button onClick={() => navigate('/signup')} type="button">Sign up</button>
        </p>
      </section>
    </main>
  )
}

export default Login
