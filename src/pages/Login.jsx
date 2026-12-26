import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import AuthArt from '../components/AuthArt'
import PasswordInput from '../components/PasswordInput'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin(event) {
    event.preventDefault()
    setNote('')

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
      else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')
        setError('Email or password is incorrect.')
      else if (err.code === 'auth/invalid-email') setError('Invalid email address.')
      else if (err.code === 'auth/network-request-failed') setError('No internet connection. Check your connection and try again.')
      else if (err.code === 'auth/too-many-requests') setError('Too many attempts. Wait a moment and try again.')
      else if (err.code === 'auth/operation-not-allowed') setError('Email sign-up is turned off in Firebase.')
      else {
        console.error('Login failed', err)
        setError(`Login failed (${err.code || 'unknown error'}). Please try again.`)
      }
    }

    setLoading(false)
  }

  async function handleReset() {
    setError('')
    setNote('')
    if (!email) {
      setError('Type your email above first, then click "Forgot password?".')
      return
    }
    try {
      await sendPasswordResetEmail(auth, email)
      setNote(`If an account exists for ${email}, a reset link is on its way.`)
    } catch (err) {
      setError(
        err.code === 'auth/invalid-email'
          ? 'Invalid email address.'
          : err.code === 'auth/network-request-failed'
            ? 'No internet connection. Check your connection and try again.'
            : 'Could not send the reset email.',
      )
    }
  }

  function enterDemo() {
    sessionStorage.setItem('karim-ai-demo', 'true')
    navigate('/dashboard')
  }

  return (
    <main className="auth">
      <AuthArt
        title="Learn the AI tools people actually use"
        text="Short courses, practice prompts, notes and an assistant, all in one place."
      />

      <section className="auth-panel">
        <h2>Welcome back</h2>
        <p>Log in to continue your AI learning path.</p>

        <form onSubmit={handleLogin} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
            />
          </div>

          <div className="auth-row">
            <button className="link-btn" onClick={handleReset} type="button">
              Forgot password?
            </button>
          </div>

          {error && <p className="form-error">{error}</p>}
          {note && <p className="form-note">{note}</p>}

          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button className="btn btn-outline btn-block" onClick={enterDemo} type="button">
          Explore the demo workspace
        </button>

        <p className="auth-switch">
          Don't have an account?{' '}
          <button className="link-btn" onClick={() => navigate('/signup')} type="button">
            Sign up
          </button>
        </p>
      </section>
    </main>
  )
}

export default Login
