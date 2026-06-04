// ============================================================
// FILE: frontend/src/pages/Home.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Shield, Clock, MapPin, Wrench, Zap, Droplets,
  Wind, Paintbrush, Bug, CheckCircle, Users, TrendingUp } from 'lucide-react'
import axios from '../api/axios'

const CATEGORIES = [
  { name: 'Plumbing',    icon: <Droplets size={28} />, color: '#3B82F6', bg: 'rgba(59,130,246,0.15)' },
  { name: 'Electrical',  icon: <Zap size={28} />,      color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  { name: 'Cleaning',    icon: <Wrench size={28} />,   color: '#10B981', bg: 'rgba(16,185,129,0.15)' },
  { name: 'Carpentry',   icon: <Wrench size={28} />,   color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)' },
  { name: 'Painting',    icon: <Paintbrush size={28} />, color: '#EC4899', bg: 'rgba(236,72,153,0.15)' },
  { name: 'AC Repair',   icon: <Wind size={28} />,     color: '#06B6D4', bg: 'rgba(6,182,212,0.15)' },
  { name: 'Pest Control',icon: <Bug size={28} />,      color: '#84CC16', bg: 'rgba(132,204,22,0.15)' },
  { name: 'Appliance Repair', icon: <Zap size={28} />, color: '#F97316', bg: 'rgba(249,115,22,0.15)' },
]

const STEPS = [
  { icon: '🔍', title: 'Choose Service',  desc: 'Browse 50+ services across categories' },
  { icon: '📅', title: 'Book a Slot',     desc: 'Pick date & time that suits you best' },
  { icon: '🧑‍🔧', title: 'Expert Arrives', desc: 'Verified professional comes to your door' },
  { icon: '✅', title: 'Pay & Rate',      desc: 'Pay via UPI or Cash after work done' },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma',   role: 'Homeowner',         rating: 5, text: 'Amazing service! The plumber came within 2 hours and fixed everything professionally.', city: 'Mumbai' },
  { name: 'Rahul Gupta',    role: 'Office Manager',    rating: 5, text: 'Used for deep cleaning. The team was thorough and the app made booking super easy!', city: 'Delhi' },
  { name: 'Anita Desai',    role: 'Working Mom',       rating: 4, text: 'Fantastic electrician. The OTP verification system gave me confidence the job was done right.', city: 'Pune' },
]

export default function Home() {
  const [services, setServices] = useState([])
  const [weather, setWeather]   = useState(null)
  const [stats]                 = useState({ users: '10K+', services: '50+', cities: '20+', rating: '4.8' })

  useEffect(() => {
    axios.get('/services').then(r => setServices(r.data.services?.slice(0, 6) || []))
    // Free weather API
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async ({ coords }) => {
        try {
          const apiKey = import.meta.env.VITE_WEATHER_KEY || 'demo'
          const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&appid=${apiKey}&units=metric`)
          const data = await res.json()
          if (data.main) setWeather({ temp: Math.round(data.main.temp), city: data.name, desc: data.weather[0].description })
        } catch {}
      })
    }
  }, [])

  return (
    <div className="page-bg">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero-gradient min-h-screen pt-24 flex items-center relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-20 left-10 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #7C3AED, transparent)' }} />
        <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #4F46E5, transparent)' }} />

        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            {/* Weather badge */}
            {weather && (
              <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full text-sm"
                style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)' }}>
                🌤️ <span className="text-gray-300">{weather.city}: {weather.temp}°C, {weather.desc}</span>
              </div>
            )}

            <h1 className="text-5xl md:text-6xl font-black leading-tight mb-6">
              Your <span className="gradient-text">Trusted</span><br />
              Local Services<br />
              <span className="text-purple-400">At Doorstep</span>
            </h1>
            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
              Book verified professionals for plumbing, electrical, cleaning & 50+ home services.
              Pay via UPI or Cash after work is done. OTP-secured completion.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-4 mb-10">
              <Link to="/services" className="btn-primary text-base px-8 py-4 glow-pulse">
                Book a Service <ArrowRight size={18} />
              </Link>
              <Link to="/signup" className="btn-secondary text-base px-8 py-4">
                Join Free →
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-4">
              {[['✅','Verified Pros'],['🔒','OTP Secured'],['⭐','4.8 Rating'],['💯','100% Genuine']].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-2 text-sm text-gray-400">
                  <span>{icon}</span><span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero graphic */}
          <div className="relative hidden md:flex justify-center">
            <div className="float relative z-10">
              <div className="w-80 h-80 rounded-3xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(79,70,229,0.3))', border: '1px solid rgba(124,58,237,0.4)', boxShadow: '0 0 80px rgba(124,58,237,0.3)' }}>
                <div className="text-center">
                  <div className="text-8xl mb-4">🔧</div>
                  <p className="text-white font-bold text-xl">Professional Service</p>
                  <p className="text-purple-300 text-sm mt-1">At Your Doorstep</p>
                </div>
              </div>
            </div>

            {/* Floating cards */}
            <div className="absolute -top-4 -left-8 card p-3 text-sm animate-bounce">
              <div className="flex items-center gap-2"><CheckCircle size={16} className="text-green-400" /><span>Booking Confirmed!</span></div>
            </div>
            <div className="absolute -bottom-4 -right-4 card p-3 text-sm" style={{ animationDelay: '1s', animation: 'bounce 2s 1s infinite' }}>
              <div className="flex items-center gap-2"><Star size={16} className="text-yellow-400 fill-yellow-400" /><span>Work Completed ✅</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Happy Users',   value: stats.users,    icon: <Users size={24} /> },
            { label: 'Services',      value: stats.services, icon: <Wrench size={24} /> },
            { label: 'Cities Served', value: stats.cities,   icon: <MapPin size={24} /> },
            { label: 'Avg Rating',    value: stats.rating,   icon: <Star size={24} /> },
          ].map(item => (
            <div key={item.label} className="card text-center p-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-purple-400 mx-auto mb-3"
                style={{ background: 'rgba(124,58,237,0.15)' }}>{item.icon}</div>
              <div className="text-3xl font-black gradient-text">{item.value}</div>
              <div className="text-gray-400 text-sm mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-3">Browse <span className="gradient-text">Service Categories</span></h2>
            <p className="text-gray-400">50+ services across 8 categories</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/services?category=${cat.name}`}
                className="card p-6 text-center group cursor-pointer hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{ background: cat.bg, color: cat.color }}>{cat.icon}</div>
                <p className="font-semibold text-sm">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ─────────────────────────────────────── */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-3">How <span className="gradient-text">It Works</span></h2>
            <p className="text-gray-400">4 simple steps to get your service done</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <div key={i} className="card text-center relative">
                {i < 3 && <div className="hidden md:block absolute top-10 -right-3 w-6 h-0.5 bg-purple-700 z-10" />}
                <div className="text-4xl mb-4">{step.icon}</div>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mx-auto mb-3"
                  style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' }}>{i + 1}</div>
                <h3 className="font-bold mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Services ─────────────────────────────────── */}
      {services.length > 0 && (
        <section className="py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-black mb-1">Popular <span className="gradient-text">Services</span></h2>
                <p className="text-gray-400">Most booked this week</p>
              </div>
              <Link to="/services" className="btn-secondary text-sm px-4 py-2">View All →</Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {services.map(s => (
                <div key={s._id} className="card group hover:scale-105 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                      style={{ background: 'rgba(124,58,237,0.15)' }}>{s.icon}</div>
                    <div className="flex items-center gap-1 text-yellow-400 text-sm">
                      <Star size={14} className="fill-yellow-400" /> {s.rating}
                    </div>
                  </div>
                  <h3 className="font-bold mb-1">{s.name}</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{s.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-purple-400 font-semibold text-sm">₹{s.price.min} - ₹{s.price.max}</span>
                    <Link to={`/book/${s._id}`} className="btn-primary text-xs px-4 py-2">Book Now</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Testimonials ──────────────────────────────────────── */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-3">What Our <span className="gradient-text">Customers Say</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} size={16} className="fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-gray-300 text-sm mb-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${t.name}`} alt="" className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-gray-400 text-xs">{t.role} • {t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────── */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center card-glow p-12 rounded-3xl"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(79,70,229,0.3))', border: '1px solid rgba(124,58,237,0.4)' }}>
          <h2 className="text-3xl md:text-4xl font-black mb-4">Ready to Get <span className="gradient-text">Started?</span></h2>
          <p className="text-gray-300 mb-8">Join 10,000+ happy customers who trust LocalServe for all their home service needs.</p>
          <Link to="/signup" className="btn-primary text-lg px-10 py-4">
            Create Free Account <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 text-center text-gray-500 text-sm border-t border-purple-900/30">
        <p>© 2024 LocalServe — Local Service Management System | College Project</p>
        <p className="mt-1">Built with ❤️ using MERN Stack</p>
      </footer>
    </div>
  )
}
