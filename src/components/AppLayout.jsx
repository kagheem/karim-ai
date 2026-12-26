import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { useStore } from '../store'
import Brand from './Logo'
import Steps from './Steps'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const syncLabels = {
  local: { text: 'Demo mode', title: 'Create an account to save your progress online' },
  loading: { text: 'Loading…', title: 'Loading your data' },
  saving: { text: 'Saving…', title: 'Saving to your account' },
  saved: { text: 'Saved', title: 'Your progress is saved to your account' },
  error: { text: 'Not saved', title: 'Could not reach the database. Changes may be lost.' },
}

function AppLayout({ children }) {
  const navigate = useNavigate()
  const { state, level, completedThisWeek, sync } = useStore()
  const firstName = (auth.currentUser?.displayName || state.name || 'there').split(' ')[0]

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses', label: 'Courses' },
    { to: '/tools', label: 'AI Tools', count: state.savedTools.length },
    { to: '/assistant', label: 'Assistant' },
    { to: '/notes', label: 'Notes', count: state.notes.length },
    { to: '/profile', label: 'Profile' },
  ]

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  async function handleLogout() {
    sessionStorage.removeItem('karim-ai-demo')
    if (auth.currentUser) {
      await signOut(auth)
    }
    navigate('/')
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand tone="dark" onClick={() => navigate('/dashboard')} />

        <nav className="nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
              {item.count > 0 && <span className="nav-count">{item.count}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-goal on-dark">
          <p className="eyebrow">This week</p>
          <strong>
            {completedThisWeek} of {state.weeklyGoal} sessions
          </strong>
          <Steps total={state.weeklyGoal} done={completedThisWeek} />
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <h1>
              {greeting()}, {firstName}
            </h1>
            <p className="masthead-line">{today}</p>
          </div>
          <div className="topbar-actions">
            <span className={`sync-chip ${sync}`} title={syncLabels[sync].title}>
              {syncLabels[sync].text}
            </span>
            <button className="level-chip" onClick={() => navigate('/profile')} type="button">
              Level {level}
            </button>
            <button className="btn btn-outline btn-sm" onClick={handleLogout} type="button">
              Log out
            </button>
          </div>
        </header>

        {children}
      </div>
    </div>
  )
}

export default AppLayout
