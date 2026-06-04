// ============================================================
// FILE: frontend/src/components/Navbar.jsx
// ============================================================
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, Wrench, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'staff' ? '/staff' : '/dashboard'
  const isActive = (path) => location.pathname === path

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-3"
      style={{ background: 'rgba(15,12,41,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(124,58,237,0.2)' }}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* ── Logo ─────────────────────────────────────────── */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' }}>
            <Wrench size={18} className="text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-black text-base gradient-text">A2Z Local</span>
            <span className="text-gray-400 text-xs font-medium">Service Company</span>
          </div>
        </Link>

        {/* ── Desktop Nav ───────────────────────────────────── */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/"
            className={`text-sm font-medium transition-colors ${isActive('/') ? 'text-purple-400' : 'text-gray-300 hover:text-white'}`}>
            Home
          </Link>
          <Link to="/services"
            className={`text-sm font-medium transition-colors ${isActive('/services') ? 'text-purple-400' : 'text-gray-300 hover:text-white'}`}>
            Services
          </Link>

          {user ? (
            <div className="relative">
              <button onClick={() => setDropOpen(!dropOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl transition-all"
                style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)' }}>
                <img src={user.avatar} alt="" className="w-7 h-7 rounded-full" />
                <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  user.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                  user.role === 'staff' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-green-500/20 text-green-400'}`}>
                  {user.role}
                </span>
                <ChevronDown size={14} className={`transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 top-12 w-52 rounded-2xl shadow-2xl py-2 z-50"
                  style={{ background: '#1a1740', border: '1px solid rgba(124,58,237,0.3)' }}
                  onMouseLeave={() => setDropOpen(false)}>
                  <Link to={dashboardPath} onClick={() => setDropOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-purple-500/10 transition-colors">
                    <LayoutDashboard size={16} className="text-purple-400" /> Dashboard
                  </Link>
                  <hr className="border-purple-900/40 my-1" />
                  <button onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full text-left">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login"  className="btn-secondary text-sm px-5 py-2">Login</Link>
              <Link to="/signup" className="btn-primary  text-sm px-5 py-2">Sign Up</Link>
            </div>
          )}
        </div>

        {/* ── Mobile menu button ────────────────────────────── */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="text-purple-400" /> : <Menu className="text-purple-400" />}
        </button>
      </div>

      {/* ── Mobile Menu ───────────────────────────────────── */}
      {menuOpen && (
        <div className="md:hidden mt-3 rounded-2xl p-4 space-y-3"
          style={{ background: '#1a1740', border: '1px solid rgba(124,58,237,0.3)' }}>
          <Link to="/"        onClick={() => setMenuOpen(false)} className="block py-2 text-gray-300 hover:text-white">Home</Link>
          <Link to="/services" onClick={() => setMenuOpen(false)} className="block py-2 text-gray-300 hover:text-white">Services</Link>
          {user ? (
            <>
              <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="block py-2 text-purple-400">Dashboard</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="block py-2 text-red-400 w-full text-left">Logout</button>
            </>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link to="/login"  onClick={() => setMenuOpen(false)} className="btn-secondary text-sm flex-1 text-center py-2">Login</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="btn-primary  text-sm flex-1 text-center py-2">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
