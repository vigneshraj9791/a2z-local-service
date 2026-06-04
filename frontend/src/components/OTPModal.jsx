// ============================================================
// FILE: frontend/src/components/OTPModal.jsx
// ============================================================
import { useState, useRef, useEffect } from 'react'
import { X, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

export default function OTPModal({ bookingRef, onVerify, onClose }) {
  const [otp, setOtp]         = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [timer, setTimer]     = useState(600) // 10 min
  const inputs = useRef([])

  useEffect(() => {
    inputs.current[0]?.focus()
    const interval = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000)
    return () => clearInterval(interval)
  }, [])

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return
    const newOtp = [...otp]
    newOtp[i] = val.slice(-1)
    setOtp(newOtp)
    if (val && i < 5) inputs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  const handleVerify = async () => {
    const code = otp.join('')
    if (code.length < 6) return toast.error('Enter 6-digit OTP')
    setLoading(true)
    try {
      await onVerify(code)
    } catch {
      setOtp(['', '', '', '', '', ''])
      inputs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="card w-full max-w-sm p-7 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg,#10B981,#059669)', boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}>
            <Shield size={28} className="text-white" />
          </div>
          <h3 className="text-xl font-bold">Work Completion OTP</h3>
          <p className="text-gray-400 text-sm mt-2">
            The staff will share an OTP sent to your email.<br />
            Enter it to confirm work done & payment.
          </p>
          <p className="text-xs text-purple-400 mt-2">Booking #{bookingRef}</p>
        </div>

        {/* OTP inputs */}
        <div className="flex gap-2 justify-center mb-6">
          {otp.map((digit, i) => (
            <input key={i} type="text" inputMode="numeric" maxLength={1} value={digit}
              ref={el => inputs.current[i] = el}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className="w-11 h-14 text-center text-2xl font-bold rounded-xl outline-none transition-all"
              style={{
                background: 'rgba(15,12,41,0.8)',
                border: digit ? '2px solid #10B981' : '1.5px solid rgba(124,58,237,0.3)',
                color: '#fff',
              }}
            />
          ))}
        </div>

        {/* Timer */}
        <p className="text-center text-sm text-gray-400 mb-5">
          {timer > 0 ? (
            <>OTP expires in <span className={`font-mono font-bold ${timer < 60 ? 'text-red-400' : 'text-green-400'}`}>{formatTime(timer)}</span></>
          ) : (
            <span className="text-red-400">⚠️ OTP expired. Ask staff to resend.</span>
          )}
        </p>

        <button onClick={handleVerify} disabled={loading || otp.join('').length < 6}
          className="btn-success w-full py-4 disabled:opacity-40">
          {loading ? <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Verifying...
          </span> : '✅ Verify & Confirm Payment'}
        </button>

        <p className="text-center text-xs text-gray-500 mt-4">
          Check your registered email for the OTP
        </p>
      </div>
    </div>
  )
}
