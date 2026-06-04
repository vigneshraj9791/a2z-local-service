// ============================================================
// FILE: frontend/src/pages/BookingDetail.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { Calendar, Clock, MapPin, User, Phone, ArrowLeft } from 'lucide-react'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`/bookings/${id}`)
      .then(r => setBooking(r.data.booking))
      .catch(() => navigate(-1))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="page-bg min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!booking) return null

  const statusClass = {
    pending:'badge-pending', confirmed:'badge-confirmed', 'in-progress':'badge-in-progress',
    completed:'badge-completed', cancelled:'badge-cancelled'
  }

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ background: 'rgba(124,58,237,0.15)' }}>{booking.service?.icon}</div>
              <div>
                <h1 className="text-xl font-bold">{booking.service?.name}</h1>
                <p className="text-gray-400 text-sm">#{booking.bookingId}</p>
              </div>
            </div>
            <span className={statusClass[booking.status]}>{booking.status}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 rounded-xl" style={{ background: 'rgba(15,12,41,0.5)' }}>
              <p className="text-gray-400 text-xs mb-1">Date & Time</p>
              <p className="font-medium">{new Date(booking.scheduledDate).toLocaleDateString('en-IN')}</p>
              <p className="text-gray-300">{booking.scheduledTime}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(15,12,41,0.5)' }}>
              <p className="text-gray-400 text-xs mb-1">Address</p>
              <p className="font-medium">{booking.address?.city}</p>
              <p className="text-gray-300 text-xs">{booking.address?.street}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(15,12,41,0.5)' }}>
              <p className="text-gray-400 text-xs mb-1">Payment</p>
              <p className="font-medium">{booking.paymentMethod?.toUpperCase()}</p>
              <p className="text-purple-400 font-bold">₹{booking.finalCost || booking.estimatedCost}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(15,12,41,0.5)' }}>
              <p className="text-gray-400 text-xs mb-1">Payment Status</p>
              <span className={booking.paymentStatus === 'completed' ? 'badge-completed' : 'badge-pending'}>
                {booking.paymentStatus}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <p className="text-xs text-gray-400 mb-1">Problem Description</p>
            <p className="text-sm">{booking.problem}</p>
          </div>

          {booking.assignedStaff && (
            <div className="p-4 rounded-xl" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
              <p className="text-xs text-gray-400 mb-2">Assigned Staff</p>
              <div className="flex items-center gap-3">
                <img src={booking.assignedStaff.avatar} alt="" className="w-10 h-10 rounded-xl" />
                <div>
                  <p className="font-semibold">{booking.assignedStaff.name}</p>
                  <a href={`tel:${booking.assignedStaff.phone}`} className="text-blue-400 text-sm hover:underline">
                    📞 {booking.assignedStaff.phone}
                  </a>
                </div>
              </div>
            </div>
          )}

          {booking.rating && (
            <div className="p-4 rounded-xl" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <p className="text-xs text-gray-400 mb-2">Your Rating</p>
              <div className="text-yellow-400">{'⭐'.repeat(booking.rating)}</div>
              {booking.review && <p className="text-sm text-gray-300 mt-1">"{booking.review}"</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
