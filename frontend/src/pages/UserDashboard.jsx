// ============================================================
// FILE: frontend/src/pages/UserDashboard.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from '../api/axios'
import toast from 'react-hot-toast'
import OTPModal from '../components/OTPModal'
import { Calendar, Clock, MapPin, Star, Plus, Package, CheckCircle, XCircle, AlertCircle, User, Phone, RefreshCw } from 'lucide-react'

const STATUS_CONFIG = {
  pending:     { class: 'badge-pending',     label: '⏳ Pending' },
  confirmed:   { class: 'badge-confirmed',   label: '✅ Confirmed' },
  'in-progress':{ class:'badge-in-progress', label: '🔧 In Progress' },
  completed:   { class: 'badge-completed',   label: '🎉 Completed' },
  cancelled:   { class: 'badge-cancelled',   label: '❌ Cancelled' },
}

export default function UserDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [activeTab, setActiveTab]     = useState('all')
  const [otpModal, setOtpModal]       = useState(null)  // { bookingId, bookingRef }
  const [ratingModal, setRatingModal] = useState(null)
  const [rating, setRating]           = useState(5)
  const [review, setReview]           = useState('')

  useEffect(() => { fetchBookings() }, [])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get('/bookings/my')
      setBookings(data.bookings || [])
    } catch (err) {
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await axios.put(`/bookings/${id}/cancel`)
      toast.success('Booking cancelled')
      fetchBookings()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel')
    }
  }

  const verifyOTP = async (otp) => {
    try {
      const { data } = await axios.post(`/bookings/${otpModal.bookingId}/verify-otp`, {
        otp, finalCost: otpModal.finalCost,
      })
      toast.success(data.message)
      setOtpModal(null)
      fetchBookings()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
      throw err
    }
  }

  const submitRating = async () => {
    try {
      await axios.put(`/bookings/${ratingModal}/rate`, { rating, review })
      toast.success('Thank you for your feedback! ⭐')
      setRatingModal(null)
      fetchBookings()
    } catch (err) {
      toast.error('Rating failed')
    }
  }

  const filtered = activeTab === 'all' ? bookings : bookings.filter(b => b.status === activeTab)

  const stats = {
    total:     bookings.length,
    active:    bookings.filter(b => ['pending','confirmed','in-progress'].includes(b.status)).length,
    completed: bookings.filter(b => b.status === 'completed').length,
    spent:     bookings.filter(b => b.paymentStatus === 'completed').reduce((sum, b) => sum + b.finalCost, 0),
  }

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Profile Header */}
        <div className="card mb-8 p-6" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(79,70,229,0.2))' }}>
          <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
            <img src={user?.avatar} alt="" className="w-20 h-20 rounded-2xl border-2 border-purple-500" />
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-2xl font-black">Welcome, {user?.name}! 👋</h1>
              <p className="text-gray-400 text-sm mt-1">{user?.email} • {user?.phone}</p>
              {user?.address?.city && (
                <p className="text-gray-400 text-sm flex items-center gap-1 justify-center md:justify-start mt-1">
                  <MapPin size={13} className="text-purple-400" /> {user.address.city}, {user.address.state}
                </p>
              )}
            </div>
            <Link to="/services" className="btn-primary text-sm px-5 py-2.5">
              <Plus size={16} /> Book Service
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: stats.total,     icon: Package,      color: '#7C3AED' },
            { label: 'Active',         value: stats.active,    icon: AlertCircle,  color: '#F59E0B' },
            { label: 'Completed',      value: stats.completed, icon: CheckCircle,  color: '#10B981' },
            { label: 'Total Spent',    value: `₹${stats.spent}`,icon: Star,        color: '#EC4899' },
          ].map(s => (
            <div key={s.label} className="card p-5 text-center">
              <s.icon size={22} className="mx-auto mb-2" style={{ color: s.color }} />
              <div className="text-2xl font-black">{s.value}</div>
              <div className="text-gray-400 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bookings */}
        <div className="card">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <h2 className="text-xl font-bold">My Bookings</h2>
            <div className="flex items-center gap-2 flex-wrap">
              {['all','pending','confirmed','in-progress','completed','cancelled'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${
                    activeTab === tab ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                  style={activeTab === tab ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' } : {}}>
                  {tab}
                </button>
              ))}
              <button onClick={fetchBookings} className="p-1.5 rounded-lg text-gray-400 hover:text-white transition-colors">
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-purple-900/20 animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="font-semibold text-lg mb-2">No bookings yet</h3>
              <p className="text-gray-400 mb-6">Book your first service today!</p>
              <Link to="/services" className="btn-primary px-6 py-3">Browse Services</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(booking => (
                <div key={booking._id} className="p-5 rounded-2xl border transition-all hover:border-purple-500/40"
                  style={{ background: 'rgba(15,12,41,0.5)', border: '1px solid rgba(124,58,237,0.15)' }}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: 'rgba(124,58,237,0.15)' }}>{booking.service?.icon}</div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold">{booking.service?.name}</span>
                          <span className={STATUS_CONFIG[booking.status]?.class}>{STATUS_CONFIG[booking.status]?.label}</span>
                        </div>
                        <p className="text-xs text-gray-500 mb-2">#{booking.bookingId}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Calendar size={11} className="text-purple-400" />
                            {new Date(booking.scheduledDate).toLocaleDateString('en-IN')}</span>
                          <span className="flex items-center gap-1"><Clock size={11} className="text-purple-400" />{booking.scheduledTime}</span>
                          <span className="flex items-center gap-1"><MapPin size={11} className="text-purple-400" />{booking.address?.city}</span>
                          <span className="font-medium text-purple-400">
                            {booking.paymentMethod === 'upi' ? '📱 UPI' : '💵 Cash'} · ₹{booking.finalCost || booking.estimatedCost}
                          </span>
                        </div>
                        {booking.assignedStaff && (
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                            <User size={11} className="text-blue-400" /> Staff: {booking.assignedStaff.name}
                            <Phone size={11} className="text-blue-400 ml-1" /> {booking.assignedStaff.phone}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 flex-wrap justify-end">
                      {/* OTP Verify - show when in-progress */}
                      {booking.status === 'in-progress' && !booking.otpVerified && (
                        <button onClick={() => setOtpModal({ bookingId: booking._id, bookingRef: booking.bookingId, finalCost: booking.estimatedCost })}
                          className="btn-success text-xs px-4 py-2">
                          🔐 Enter OTP
                        </button>
                      )}
                      {/* Rate - completed & not rated */}
                      {booking.status === 'completed' && !booking.rating && (
                        <button onClick={() => setRatingModal(booking._id)}
                          className="btn-amber text-xs px-4 py-2">⭐ Rate</button>
                      )}
                      {/* Cancel */}
                      {['pending','confirmed'].includes(booking.status) && (
                        <button onClick={() => cancelBooking(booking._id)} className="btn-danger text-xs px-4 py-2">Cancel</button>
                      )}
                      {booking.rating && (
                        <div className="flex items-center gap-1 text-yellow-400 text-sm px-3">
                          {'⭐'.repeat(booking.rating)}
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

      {/* OTP Modal */}
      {otpModal && (
        <OTPModal
          bookingRef={otpModal.bookingRef}
          onVerify={verifyOTP}
          onClose={() => setOtpModal(null)}
        />
      )}

      {/* Rating Modal */}
      {ratingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="card w-full max-w-sm p-6">
            <h3 className="text-xl font-bold mb-4 text-center">Rate Your Experience ⭐</h3>
            <div className="flex gap-2 justify-center mb-4">
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(n)} className="text-3xl transition-transform hover:scale-110">
                  {n <= rating ? '⭐' : '☆'}
                </button>
              ))}
            </div>
            <textarea placeholder="Write a review (optional)..." value={review} onChange={e => setReview(e.target.value)}
              rows={3} className="input-field resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setRatingModal(null)} className="btn-secondary flex-1 py-3">Cancel</button>
              <button onClick={submitRating} className="btn-primary flex-1 py-3">Submit ⭐</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
