// ============================================================
// FILE: frontend/src/pages/Services.jsx
// ============================================================
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Star, Clock, ChevronDown, Filter } from 'lucide-react'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = [
  'All','Plumbing','Electrical','Cleaning','Carpentry',
  'Painting','AC Repair','Appliance Repair','Pest Control',
]

export default function Services() {
  const { user } = useAuth()
  const [searchParams]              = useSearchParams()
  const [services, setServices]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [category, setCategory]     = useState(searchParams.get('category') || 'All')
  const [sortBy, setSortBy]         = useState('rating')

  useEffect(() => { fetchServices() }, [category])

  const fetchServices = async () => {
    setLoading(true)
    try {
      const params = {}
      if (category !== 'All') params.category = category
      if (search) params.search = search
      const { data } = await axios.get('/services', { params })
      setServices(data.services || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = services
    .filter(s =>
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortBy === 'rating'   ? b.rating - a.rating :
      sortBy === 'price'    ? a.price  - b.price  :
                              b.totalBookings - a.totalBookings
    )

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black mb-2">
            Our <span className="gradient-text">Services</span>
          </h1>
          <p className="text-gray-400">
            Professional services at fixed prices — no hidden charges!
          </p>
        </div>

        {/* Search & Filters */}
        <div className="card mb-8 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input placeholder="Search services..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchServices()}
                className="input-field pl-12" />
            </div>
            <div className="relative">
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                className="input-field pr-10 appearance-none cursor-pointer" style={{ minWidth: '160px' }}>
                <option value="rating">Sort: Top Rated</option>
                <option value="price">Sort: Price Low</option>
                <option value="bookings">Sort: Most Booked</option>
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
            <button onClick={fetchServices} className="btn-primary px-6 py-3">
              <Filter size={16} /> Search
            </button>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 mt-4 flex-wrap">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  category === cat ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-purple-500/10'}`}
                style={category === cat ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' } : {}}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-gray-400 text-sm mb-6">{filtered.length} services found</p>

        {/* Services grid */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-purple-900/30 mb-4" />
                <div className="h-5 bg-purple-900/30 rounded mb-2 w-3/4" />
                <div className="h-4 bg-purple-900/20 rounded mb-4 w-full" />
                <div className="h-4 bg-purple-900/20 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">No services found</h3>
            <p className="text-gray-400">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {filtered.map(s => (
              <div key={s._id} className="card group hover:scale-[1.02] transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110"
                    style={{ background: 'rgba(124,58,237,0.15)' }}>{s.icon}</div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-yellow-400 text-sm justify-end">
                      <Star size={13} className="fill-yellow-400" /> {s.rating}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{s.totalBookings} bookings</div>
                  </div>
                </div>

                {/* Category badge */}
                <span className="text-xs px-2 py-1 rounded-full mb-3 inline-block"
                  style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA', border: '1px solid rgba(124,58,237,0.3)' }}>
                  {s.category}
                </span>

                <h3 className="font-bold text-lg mb-2">{s.name}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{s.description}</p>

                <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                  <Clock size={12} /> {s.duration}
                </div>

                {/* FIXED PRICE display */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-purple-400">₹{s.price}</span>
                    <span className="text-xs text-green-400 px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                      Fixed Price
                    </span>
                  </div>
                  {user ? (
                    <Link to={`/book/${s._id}`} className="btn-primary text-sm px-5 py-2.5">
                      Book Now
                    </Link>
                  ) : (
                    <Link to="/login" className="btn-secondary text-sm px-5 py-2.5">
                      Login to Book
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
