import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Tools from './pages/Tools'
import Assistant from './pages/Assistant'
import Notes from './pages/Notes'
import Profile from './pages/Profile'
import AppLayout from './components/AppLayout'
import Toast from './components/Toast'
import { StoreProvider, useStore } from './store'
import { LogoMark } from './components/Logo'
import './App.css'

function ProtectedPage({ children }) {
  const { ready, signedIn } = useStore()
  const allowed = signedIn || sessionStorage.getItem('karim-ai-demo') === 'true'

  if (!ready) {
    return (
      <div className="loading-screen">
        <LogoMark size={52} />
        <p>Opening your workspace...</p>
      </div>
    )
  }

  if (!allowed) return <Navigate to="/" replace />

  return <AppLayout>{children}</AppLayout>
}

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedPage><Dashboard /></ProtectedPage>} />
          <Route path="/courses" element={<ProtectedPage><Courses /></ProtectedPage>} />
          <Route path="/courses/:slug" element={<ProtectedPage><CourseDetail /></ProtectedPage>} />
          <Route path="/tools" element={<ProtectedPage><Tools /></ProtectedPage>} />
          <Route path="/assistant" element={<ProtectedPage><Assistant /></ProtectedPage>} />
          <Route path="/notes" element={<ProtectedPage><Notes /></ProtectedPage>} />
          <Route path="/profile" element={<ProtectedPage><Profile /></ProtectedPage>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toast />
    </StoreProvider>
  )
}

export default App
