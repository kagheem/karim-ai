import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { auth } from '../firebase'
import { PENDING_NAME_KEY } from '../store'
import AuthArt from '../components/AuthArt'
import Brand from '../components/Brand'
import PasswordInput from '../components/PasswordInput'

function passwordStrength(password) {
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[0-9]/.test(password) && /[a-zA-Z]/.test(password)) score += 1
  if (/[^a-zA-Z0-9]/.test(password)) score += 1
  return score
}

const strengthLabels = ['Too short', 'Weak', 'Okay', 'Strong', 'Very strong']

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const strength = passwordStrength(password)

  async function handleSignup(event) {
    event.preventDefault()

    if (!name || !email || !password) {
      setError('Please fill in all fields.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    setError('')

    try {
      // the store reads this when it creates the new account's online record
      sessionStorage.setItem(PENDING_NAME_KEY, name.trim())
      const { user } = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(user, { displayName: name.trim() })
      sessionStorage.removeItem('karim-ai-demo')
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') setError('This email is already registered.')
      else if (err.code === 'auth/invalid-email') setError('Invalid email address.')
      else if (err.code === 'auth/weak-password') setError('Password is too weak.')
      else setError('Signup failed. Please try again.')
    }

    setLoading(false)
  }

  return (
    <main className="auth">
      <AuthArt
        title="Build a learning habit around"
        accent="modern AI."
        text="Start with guided courses, then practice with exercises, saved tools, notes and a focused assistant."
      />

      <section className="auth-panel">
        <Brand />
        <h2>Create account</h2>
        <p>Start your AI learning journey.</p>

        <form onSubmit={handleSignup} noValidate>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              className="input"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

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
              placeholder="At least 6 characters"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
            />
            {password && (
              <>
                <span className={`progress ${strength < 2 ? 'red' : ''}`}>
                  <span style={{ width: `${(strength / 4) * 100}%` }} />
                </span>
                <small className="muted">{strengthLabels[strength]}</small>
              </>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <button className="link-btn" onClick={() => navigate('/')} type="button">
            Log in
          </button>
        </p>
      </section>
    </main>
  )
}

export default Signup
