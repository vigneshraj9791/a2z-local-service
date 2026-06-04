// ============================================================
// FILE: frontend/src/pages/Signup.jsx
// ============================================================
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, User, Mail, Phone, Lock, MapPin, Wrench } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [step, setStep]         = useState(1) // 2-step form
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPass: '',
    street: '', city: '', state: '', pincode: '',
  })

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const step1Valid = form.name && form.email && form.phone && form.password && form.confirmPass
  const nextStep = () => {
    if (!step1Valid) return toast.error('Fill all required fields')
    if (form.password.length < 6) return toast.error('Password min 6 characters')
    if (form.password !== form.confirmPass) return toast.error('Passwords do not match')
    if (!/^[6-9]\d{9}$/.test(form.phone)) return toast.error('Enter valid 10-digit phone')
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register({
        name: form.name, email: form.email, phone: form.phone, password: form.password,
        address: { street: form.street, city: form.city, state: form.state, pincode: form.pincode },
      })
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-bg min-h-screen flex items-center justify-center px-4 pt-20 pb-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', boxShadow: '0 0 40px rgba(124,58,237,0.5)' }}>
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-black mb-1">Create Account 🚀</h1>
          <p className="text-gray-400">No OTP required — instant signup!</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-6">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'text-white' : 'text-gray-500'}`}
                style={{ background: step >= s ? 'linear-gradient(135deg,#7C3AED,#4F46E5)' : 'rgba(124,58,237,0.1)' }}>
                {s}
              </div>
              <span className={`text-sm ${step >= s ? 'text-white' : 'text-gray-500'}`}>
                {s === 1 ? 'Basic Info' : 'Address'}
              </span>
              {s < 2 && <div className="flex-1 h-0.5 rounded" style={{ background: step > s ? '#7C3AED' : 'rgba(124,58,237,0.2)' }} />}
            </div>
          ))}
        </div>

        <div className="card">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name *</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input placeholder="Ravi Kumar" value={form.name} onChange={e => set('name', e.target.value)}
                    className="input-field pl-11" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email *</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="email" placeholder="ravi@example.com" value={form.email} onChange={e => set('email', e.target.value)}
                    className="input-field pl-11" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone *</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="tel" placeholder="9876543210" maxLength={10} value={form.phone} onChange={e => set('phone', e.target.value)}
                    className="input-field pl-11" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password} onChange={e => set('password', e.target.value)}
                    className="input-field pl-11 pr-11" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="password" placeholder="Repeat password" value={form.confirmPass} onChange={e => set('confirmPass', e.target.value)}
                    className="input-field pl-11" />
                </div>
              </div>
              <button onClick={nextStep} className="btn-primary w-full py-4">
                Next: Add Address →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-gray-400 mb-2">Address is optional but helps assign nearby staff faster.</p>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Street / Area</label>
                <input placeholder="e.g. 12, MG Road" value={form.street} onChange={e => set('street', e.target.value)}
                  className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">City</label>
                  <input placeholder="Mumbai" value={form.city} onChange={e => set('city', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">State</label>
                  <input placeholder="Maharashtra" value={form.state} onChange={e => set('state', e.target.value)}
                    className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">PIN Code</label>
                <input placeholder="400001" maxLength={6} value={form.pincode} onChange={e => set('pincode', e.target.value)}
                  className="input-field" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← Back</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 disabled:opacity-50">
                  {loading ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </span> : 'Create Account 🎉'}
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-gray-400 text-sm mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
