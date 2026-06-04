// ============================================================
// FILE: frontend/src/pages/Login.jsx
// ============================================================
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, Mail, Lock, Wrench, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]         = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Fill all fields')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'staff') navigate('/staff')
      else navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  // Demo login helper
  const demoLogin = async (role) => {
    const creds = {
      admin: { email: 'admin@localserve.com', password: 'admin123' },
      staff: { email: 'staff@localserve.com', password: 'staff123' },
      user:  { email: 'user@localserve.com',  password: 'user123'  },
    }
    setForm(creds[role])
  }

  return (
    <div className="page-bg min-h-screen flex items-center justify-center px-4 pt-20">
      {/* Background effects */}
      <div className="absolute top-32 left-20 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7C3AED, transparent)' }} />

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', boxShadow: '0 0 40px rgba(124,58,237,0.5)' }}>
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-black mb-1">Welcome Back 👋</h1>
          <p className="text-gray-400">Sign in to your LocalServe account</p>
        </div>

        {/* Demo role buttons */}
        <div className="card mb-6 p-4">
          <p className="text-xs text-gray-400 text-center mb-3">🎓 Quick Demo Login</p>
          <div className="grid grid-cols-3 gap-2">
            {['admin','staff','user'].map(role => (
              <button key={role} onClick={() => demoLogin(role)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all capitalize
                  ${role==='admin' ? 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25' :
                    role==='staff' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 hover:bg-blue-500/25' :
                    'bg-green-500/15 text-green-400 border border-green-500/30 hover:bg-green-500/25'}`}>
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="card space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field pl-11" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-field pl-11 pr-11" required />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? (
              <span className="flex items-center gap-2 justify-center">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              <span className="flex items-center gap-2 justify-center">Sign In <ArrowRight size={18} /></span>
            )}
          </button>

          <p className="text-center text-gray-400 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-purple-400 hover:text-purple-300 font-semibold">Create one free</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
