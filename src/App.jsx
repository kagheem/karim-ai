import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Tools from './pages/Tools'
import Assistant from './pages/Assistant'
import Profile from './pages/Profile'
import AppLayout from './components/AppLayout'
import { auth } from './firebase'
import './App.css'

function ProtectedPage({ children }) {
  const [checking, setChecking] = useState(true)
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAllowed(Boolean(user) || sessionStorage.getItem('karim-ai-demo') === 'true')
      setChecking(false)
    })

    return unsubscribe
  }, [])

  if (checking) {
    return (
      <div className="loading-screen">
        <div className="brand-mark">K</div>
        <p>Opening your workspace...</p>
      </div>
    )
  }

  if (!allowed) return <Navigate to="/" replace />

  return <AppLayout>{children}</AppLayout>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<ProtectedPage><Dashboard /></ProtectedPage>} />
        <Route path="/courses" element={<ProtectedPage><Courses /></ProtectedPage>} />
        <Route path="/courses/:slug" element={<ProtectedPage><CourseDetail /></ProtectedPage>} />
        <Route path="/tools" element={<ProtectedPage><Tools /></ProtectedPage>} />
        <Route path="/assistant" element={<ProtectedPage><Assistant /></ProtectedPage>} />
        <Route path="/profile" element={<ProtectedPage><Profile /></ProtectedPage>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
