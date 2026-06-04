// ============================================================
// FILE: frontend/src/pages/StaffDashboard.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import axios from '../api/axios'
import toast from 'react-hot-toast'
import { Calendar, MapPin, Phone, User, RefreshCw, CheckCircle, Play, Send } from 'lucide-react'

export default function StaffDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings]   = useState([])
  const [profile, setProfile]     = useState(null)
  const [stats, setStats]         = useState({})
  const [loading, setLoading]     = useState(true)
  const [tab, setTab]             = useState('active')
  const [otpSending, setOtpSending] = useState(null)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [bookRes, profRes] = await Promise.all([
        axios.get('/bookings/staff-bookings'),
        axios.get('/staff/profile'),
      ])
      setBookings(bookRes.data.bookings || [])
      setProfile(profRes.data.staff)
      setStats(profRes.data.stats)
    } catch (err) {
      toast.error('Failed to load')
    } finally {
      setLoading(false)
    }
  }

  const startWork = async (id) => {
    try {
      await axios.put(`/staff/bookings/${id}/start`)
      toast.success('Work started! 🔧')
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  const sendCompletionOTP = async (booking) => {
    setOtpSending(booking._id)
    try {
      const { data } = await axios.post(`/bookings/${booking._id}/generate-otp`)
      toast.success(data.message)
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setOtpSending(null)
    }
  }

  const active    = bookings.filter(b => ['confirmed','in-progress','pending'].includes(b.status))
  const completed = bookings.filter(b => b.status === 'completed')
  const displayed = tab === 'active' ? active : completed

  const statusClass = { pending:'badge-pending', confirmed:'badge-confirmed', 'in-progress':'badge-in-progress', completed:'badge-completed' }

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="card mb-8 p-6" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(124,58,237,0.2))' }}>
          <div className="flex items-center gap-5">
            <img src={user?.avatar} alt="" className="w-16 h-16 rounded-2xl border-2 border-blue-500" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-black">{user?.name}</h1>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">Staff</span>
              </div>
              <p className="text-gray-400 text-sm">{user?.email} • {user?.phone}</p>
              {profile?.assignedServices?.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {profile.assignedServices.map(s => (
                    <span key={s._id} className="text-xs px-2 py-1 rounded-full"
                      style={{ background: 'rgba(59,130,246,0.15)', color: '#93C5FD', border: '1px solid rgba(59,130,246,0.3)' }}>
                      {s.icon} {s.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Jobs',  value: stats.total,        color: '#7C3AED' },
            { label: 'Active',      value: stats.pending,      color: '#F59E0B' },
            { label: 'Completed',   value: stats.completed,    color: '#10B981' },
            { label: 'Earnings',    value: `₹${stats.totalEarnings || 0}`, color: '#EC4899' },
          ].map(s => (
            <div key={s.label} className="card p-5 text-center">
              <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
              <div className="text-gray-400 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bookings */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">My Assignments</h2>
            <div className="flex items-center gap-2">
              {['active','completed'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${
                    tab === t ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                  style={tab === t ? { background: 'linear-gradient(135deg,#3B82F6,#7C3AED)' } : {}}>
                  {t} {t === 'active' ? `(${active.length})` : `(${completed.length})`}
                </button>
              ))}
              <button onClick={fetchAll} className="p-2 rounded-lg text-gray-400 hover:text-white">
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-28 rounded-xl bg-blue-900/20 animate-pulse" />)}</div>
          ) : displayed.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">{tab === 'active' ? '📭' : '🏆'}</div>
              <p className="text-gray-400">{tab === 'active' ? 'No active assignments' : 'No completed jobs yet'}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayed.map(b => (
                <div key={b._id} className="p-5 rounded-2xl border transition-all"
                  style={{ background: 'rgba(15,12,41,0.5)', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex gap-4 items-start flex-1">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: 'rgba(59,130,246,0.15)' }}>{b.service?.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold">{b.service?.name}</span>
                          <span className={statusClass[b.status]}>{b.status}</span>
                        </div>
                        <p className="text-xs text-gray-500 mb-2">#{b.bookingId}</p>
                        <div className="space-y-1 text-xs text-gray-400">
                          <div className="flex items-center gap-2">
                            <User size={11} className="text-blue-400" /> {b.user?.name}
                            <Phone size={11} className="text-blue-400 ml-2" />
                            <a href={`tel:${b.user?.phone}`} className="text-blue-400 hover:underline">{b.user?.phone}</a>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar size={11} className="text-blue-400" />
                            {new Date(b.scheduledDate).toLocaleDateString('en-IN')} at {b.scheduledTime}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={11} className="text-blue-400" />
                            {b.address?.street}, {b.address?.city} - {b.address?.pincode}
                          </div>
                          <div className="mt-2 p-2 rounded-lg text-gray-300 text-xs"
                            style={{ background: 'rgba(124,58,237,0.1)' }}>
                            💬 {b.problem}
                          </div>
                          <div className="flex gap-2 mt-1">
                            <span className={b.paymentMethod === 'upi' ? 'text-purple-400' : 'text-green-400'}>
                              {b.paymentMethod === 'upi' ? '📱 UPI' : '💵 Cash'} · ₹{b.finalCost || b.estimatedCost}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-fit">
                      {b.status === 'confirmed' && (
                        <button onClick={() => startWork(b._id)} className="btn-primary text-xs px-4 py-2.5">
                          <Play size={13} /> Start Work
                        </button>
                      )}
                      {b.status === 'in-progress' && (
                        <button onClick={() => sendCompletionOTP(b)}
                          disabled={otpSending === b._id}
                          className="btn-success text-xs px-4 py-2.5 disabled:opacity-50">
                          {otpSending === b._id ? (
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />Sending...
                            </span>
                          ) : (
                            <><Send size={13} /> Send OTP to User</>
                          )}
                        </button>
                      )}
                      {b.status === 'completed' && (
                        <div className="flex items-center gap-1 text-green-400 text-sm">
                          <CheckCircle size={16} /> Done · ₹{b.finalCost}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
