import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/courses', label: 'Courses' },
  { to: '/tools', label: 'AI Tools' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/profile', label: 'Profile' },
]

function AppLayout({ children }) {
  const navigate = useNavigate()

  async function handleLogout() {
    sessionStorage.removeItem('karim-ai-demo')
    if (auth.currentUser) {
      await signOut(auth)
    }
    navigate('/')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand-button" onClick={() => navigate('/dashboard')} type="button">
          <span className="brand-mark">K</span>
          <span>
            Karim<span>.ai</span>
          </span>
        </button>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-card">
          <p className="eyebrow">This week</p>
          <strong>3 of 5 sessions</strong>
          <div className="mini-progress">
            <span style={{ width: '60%' }} />
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">AI learning workspace</p>
            <h1>Welcome back, Karim</h1>
          </div>
          <button className="ghost-button" onClick={handleLogout} type="button">
            Logout
          </button>
        </header>

        {children}
      </div>
    </div>
  )
}

export default AppLayout
