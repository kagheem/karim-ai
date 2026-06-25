import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSignup() {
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
      await createUserWithEmailAndPassword(auth, email, password)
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
    <main className="auth-page">
      <section className="auth-art">
        <div className="brand-lockup">
          <span className="brand-mark">K</span>
          <span>
            Karim<span>.ai</span>
          </span>
        </div>
        <h1>Build a learning habit around modern AI tools.</h1>
        <p>Start with guided courses, then practice with exercises, tool cards, and a focused assistant.</p>
        <div className="auth-stats">
          <span><strong>7</strong> day streak</span>
          <span><strong>3</strong> active paths</span>
          <span><strong>Level</strong> 3</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="mobile-brand brand-lockup">
          <span className="brand-mark">K</span>
          <span>
            Karim<span>.ai</span>
          </span>
        </div>
        <h2>Create account</h2>
        <p>Start your AI learning journey.</p>

        <div className="field-group">
          <label>Full name</label>
          <input
            type="text"
            placeholder="Karim Ait Ali"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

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
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" onClick={handleSignup} disabled={loading} type="button">
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        <p className="auth-switch">
          Already have an account?{' '}
          <button onClick={() => navigate('/')} type="button">Login</button>
        </p>
      </section>
    </main>
  )
}

export default Signup
