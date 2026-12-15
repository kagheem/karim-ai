import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { useStore } from '../store'
import Brand from './Brand'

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
  const { state, level, streak, completedThisWeek, sync } = useStore()
  const firstName = (auth.currentUser?.displayName || state.name || 'there').split(' ')[0]
  const weeklyPercent = Math.min(100, Math.round((completedThisWeek / state.weeklyGoal) * 100))

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses', label: 'Courses' },
    { to: '/tools', label: 'AI Tools', count: state.savedTools.length },
    { to: '/assistant', label: 'Assistant' },
    { to: '/notes', label: 'Notes', count: state.notes.length },
    { to: '/profile', label: 'Profile' },
  ]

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
        <Brand onClick={() => navigate('/dashboard')} />

        <nav className="nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
              {item.count > 0 && <span className="nav-count">{item.count}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-goal">
          <p className="eyebrow">This week</p>
          <strong>
            {completedThisWeek} of {state.weeklyGoal} sessions
          </strong>
          <span className="progress red">
            <span style={{ width: `${weeklyPercent}%` }} />
          </span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">AI learning workspace</p>
            <h1>
              {greeting()}, {firstName}
            </h1>
          </div>
          <div className="topbar-actions">
            <span className={`sync-chip ${sync}`} title={syncLabels[sync].title}>
              {syncLabels[sync].text}
            </span>
            <span className="streak-chip">
              <b>{streak}</b> day streak
            </span>
            <button className="level-chip" onClick={() => navigate('/profile')} type="button" style={{ background: 'none', cursor: 'pointer' }}>
              <b>{level}</b> Level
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
