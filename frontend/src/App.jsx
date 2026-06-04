// ============================================================
// FILE: frontend/src/App.jsx
// ============================================================
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Home            from './pages/Home'
import Login           from './pages/Login'
import Signup          from './pages/Signup'
import Services        from './pages/Services'
import BookService     from './pages/BookService'
import UserDashboard   from './pages/UserDashboard'
import AdminDashboard  from './pages/AdminDashboard'
import StaffDashboard  from './pages/StaffDashboard'
import BookingDetail   from './pages/BookingDetail'
import Navbar          from './components/Navbar'

// Route guard components
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'#0F0C29'}}>
      <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    if (user.role === 'staff') return <Navigate to="/staff" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/"        element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/login"   element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup"  element={<PublicRoute><Signup /></PublicRoute>} />

        {/* User */}
        <Route path="/dashboard" element={<PrivateRoute roles={['user']}><UserDashboard /></PrivateRoute>} />
        <Route path="/book/:serviceId" element={<PrivateRoute roles={['user']}><BookService /></PrivateRoute>} />
        <Route path="/bookings/:id"    element={<PrivateRoute roles={['user','admin','staff']}><BookingDetail /></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin"   element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />

        {/* Staff */}
        <Route path="/staff"   element={<PrivateRoute roles={['staff']}><StaffDashboard /></PrivateRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
