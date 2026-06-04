// ============================================================
// FILE: frontend/src/pages/BookService.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from '../api/axios'
import toast from 'react-hot-toast'
import { Calendar, Clock, MapPin, AlertCircle, CreditCard, Banknote, Star, ChevronRight, Tag } from 'lucide-react'

const TIME_SLOTS = [
  '08:00 AM','09:00 AM','10:00 AM','11:00 AM','12:00 PM',
  '02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM',
]

export default function BookService() {
  const { serviceId } = useParams()
  const navigate      = useNavigate()
  const { user }      = useAuth()
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep]       = useState(1)
  const [form, setForm] = useState({
    scheduledDate: '',
    scheduledTime: '',
    problem: '',
    street:  user?.address?.street  || '',
    city:    user?.address?.city    || '',
    state:   user?.address?.state   || '',
    pincode: user?.address?.pincode || '',
    paymentMethod: 'cash',
    upiId: '',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  useEffect(() => {
    axios.get(`/services/${serviceId}`)
      .then(r => setService(r.data.service))
      .catch(() => toast.error('Service not found'))
  }, [serviceId])

  const submitBooking = async () => {
    setLoading(true)
    try {
      const { data } = await axios.post('/bookings', {
        serviceId,
        scheduledDate:  form.scheduledDate,
        scheduledTime:  form.scheduledTime,
        address: {
          street:  form.street,
          city:    form.city,
          state:   form.state,
          pincode: form.pincode,
        },
        problem:        form.problem,
        paymentMethod:  form.paymentMethod,
        estimatedCost:  service.price, // always use fixed price
      })
      toast.success('🎉 Booking confirmed!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  if (!service) return (
    <div className="page-bg min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const minDate = new Date().toISOString().split('T')[0]

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
            style={{ background: 'rgba(124,58,237,0.15)' }}>{service.icon}</div>
          <div>
            <h1 className="text-2xl font-black">Book {service.name}</h1>
            <div className="flex items-center gap-3 text-sm mt-1">
              <span className="text-gray-400">{service.category}</span>
              <span className="text-yellow-400">⭐ {service.rating}</span>
              <span className="text-purple-400 font-bold text-lg">₹{service.price}</span>
              <span className="text-xs text-green-400 px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                Fixed Price
              </span>
            </div>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-8">
          {['Schedule', 'Address & Problem', 'Payment'].map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step > i+1  ? 'bg-green-500 text-white' :
                step === i+1 ? 'text-white' : 'text-gray-500'}`}
                style={step === i+1 ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' } :
                       step > i+1  ? {} : { background: 'rgba(124,58,237,0.1)' }}>
                {step > i+1 ? '✓' : i+1}
              </div>
              <span className={`text-sm hidden md:block ${step === i+1 ? 'text-white' : 'text-gray-500'}`}>
                {label}
              </span>
              {i < 2 && <ChevronRight size={14} className="text-gray-600 mx-1" />}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {/* ── Main form ──────────────────────────────────── */}
          <div className="md:col-span-2">

            {/* STEP 1: Schedule */}
            {step === 1 && (
              <div className="card space-y-6">
                <h2 className="text-xl font-bold">📅 Choose Date & Time</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Preferred Date *</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="date" min={minDate} value={form.scheduledDate}
                      onChange={e => set('scheduledDate', e.target.value)}
                      className="input-field pl-11" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">Time Slot *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button key={slot} onClick={() => set('scheduledTime', slot)}
                        className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                          form.scheduledTime === slot
                            ? 'text-white'
                            : 'text-gray-400 hover:text-white border border-purple-900/40 hover:border-purple-500/40'}`}
                        style={form.scheduledTime === slot
                          ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none' } : {}}>
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
                <button disabled={!form.scheduledDate || !form.scheduledTime}
                  onClick={() => setStep(2)}
                  className="btn-primary w-full py-4 disabled:opacity-40">
                  Next →
                </button>
              </div>
            )}

            {/* STEP 2: Address & Problem */}
            {step === 2 && (
              <div className="card space-y-5">
                <h2 className="text-xl font-bold">📍 Service Address</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Street / Area *</label>
                  <input placeholder="12, MG Road, Near Park" value={form.street}
                    onChange={e => set('street', e.target.value)} className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">City *</label>
                    <input placeholder="Mumbai" value={form.city}
                      onChange={e => set('city', e.target.value)} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">State *</label>
                    <input placeholder="Maharashtra" value={form.state}
                      onChange={e => set('state', e.target.value)} className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">PIN Code *</label>
                  <input placeholder="400001" maxLength={6} value={form.pincode}
                    onChange={e => set('pincode', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Describe the Problem *</label>
                  <textarea
                    placeholder="e.g. Kitchen pipe is leaking near the sink..."
                    value={form.problem}
                    onChange={e => set('problem', e.target.value)}
                    rows={4} className="input-field resize-none" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← Back</button>
                  <button
                    disabled={!form.street || !form.city || !form.pincode || !form.problem}
                    onClick={() => setStep(3)}
                    className="btn-primary flex-1 py-3 disabled:opacity-40">
                    Next →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Payment */}
            {step === 3 && (
              <div className="card space-y-5">
                <h2 className="text-xl font-bold">💳 Payment Method</h2>

                {/* Info banner */}
                <div className="p-3 rounded-xl text-sm"
                  style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
                  <AlertCircle size={14} className="inline mr-2 text-yellow-400" />
                  <span className="text-yellow-300">
                    No online payment! Pay the staff member directly after work is done.
                  </span>
                </div>

                {/* Payment options */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: 'cash', icon: <Banknote size={28} />, label: 'Cash',  desc: 'Pay cash after work' },
                    { value: 'upi',  icon: <CreditCard size={28} />, label: 'UPI', desc: 'Pay via UPI to staff' },
                  ].map(opt => (
                    <button key={opt.value} onClick={() => set('paymentMethod', opt.value)}
                      className={`p-5 rounded-2xl text-center transition-all border-2 ${
                        form.paymentMethod === opt.value
                          ? 'border-purple-500'
                          : 'border-purple-900/40 hover:border-purple-700/60'}`}
                      style={form.paymentMethod === opt.value
                        ? { background: 'rgba(124,58,237,0.15)' }
                        : { background: 'rgba(15,12,41,0.5)' }}>
                      <div className={`flex justify-center mb-2 ${form.paymentMethod === opt.value ? 'text-purple-400' : 'text-gray-400'}`}>
                        {opt.icon}
                      </div>
                      <div className="font-bold">{opt.label}</div>
                      <div className="text-xs text-gray-400 mt-1">{opt.desc}</div>
                    </button>
                  ))}
                </div>

                {form.paymentMethod === 'upi' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Your UPI ID (optional)</label>
                    <input placeholder="yourname@upi" value={form.upiId}
                      onChange={e => set('upiId', e.target.value)} className="input-field" />
                    <p className="text-xs text-gray-500 mt-1">Staff will share their UPI ID on arrival</p>
                  </div>
                )}

                {/* Fixed price notice */}
                <div className="p-4 rounded-xl"
                  style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Tag size={16} className="text-purple-400" />
                    <span className="text-sm font-semibold text-purple-300">Fixed Price — No Hidden Charges</span>
                  </div>
                  <p className="text-gray-400 text-xs">
                    You will pay exactly <strong className="text-white">₹{service.price}</strong> to the staff after the work is completed and verified via OTP.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="btn-secondary flex-1 py-3">← Back</button>
                  <button onClick={submitBooking} disabled={loading}
                    className="btn-success flex-1 py-3 disabled:opacity-40">
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Booking...
                      </span>
                    ) : '✅ Confirm Booking'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Summary sidebar ────────────────────────────── */}
          <div className="card h-fit">
            <h3 className="font-bold mb-4 text-lg">📋 Booking Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-3 items-start pb-3 border-b border-purple-900/30">
                <div className="text-2xl">{service.icon}</div>
                <div>
                  <p className="font-semibold">{service.name}</p>
                  <p className="text-gray-400 text-xs">{service.category}</p>
                </div>
              </div>

              {form.scheduledDate && (
                <div className="flex items-center gap-2 text-gray-300">
                  <Calendar size={13} className="text-purple-400" />
                  {new Date(form.scheduledDate).toLocaleDateString('en-IN', {
                    weekday: 'short', day: 'numeric', month: 'short',
                  })}
                </div>
              )}
              {form.scheduledTime && (
                <div className="flex items-center gap-2 text-gray-300">
                  <Clock size={13} className="text-purple-400" /> {form.scheduledTime}
                </div>
              )}
              {form.city && (
                <div className="flex items-center gap-2 text-gray-300">
                  <MapPin size={13} className="text-purple-400" /> {form.city}
                </div>
              )}

              {/* Fixed price summary */}
              <div className="pt-3 border-t border-purple-900/30 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Service Charge</span>
                  <span className="text-white font-semibold">₹{service.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Platform Fee</span>
                  <span className="text-green-400 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between border-t border-purple-900/30 pt-2">
                  <span className="font-bold">Total</span>
                  <span className="text-purple-400 font-black text-lg">₹{service.price}</span>
                </div>
                <p className="text-xs text-green-400 text-center mt-1">✅ Fixed Price — No extra charges</p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 pt-1">
                <Star size={11} className="text-yellow-400 fill-yellow-400" />
                {service.rating} rating • {service.totalBookings} bookings
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
