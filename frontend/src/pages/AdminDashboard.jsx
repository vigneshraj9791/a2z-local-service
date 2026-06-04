// ============================================================
// FILE: frontend/src/pages/AdminDashboard.jsx
// ============================================================
import { useEffect, useState } from 'react'
import axios from '../api/axios'
import toast from 'react-hot-toast'
import {
  Users, Package, Wrench, TrendingUp, RefreshCw,
  UserPlus, ToggleLeft, ToggleRight, UserCheck, X
} from 'lucide-react'

const TABS = ['Overview', 'Bookings', 'Users', 'Staff', 'Services']

export default function AdminDashboard() {
  const [tab, setTab]           = useState('Overview')
  const [stats, setStats]       = useState(null)
  const [bookings, setBookings] = useState([])
  const [users, setUsers]       = useState([])
  const [staffList, setStaffList] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading]   = useState(true)
  const [newStaff, setNewStaff] = useState({ name:'', email:'', phone:'', password:'', assignedServices:[] })
  const [showStaffForm, setShowStaffForm] = useState(false)

  // Assign staff modal state
  const [assignModal, setAssignModal] = useState(null) // { bookingId, bookingRef, serviceName }
  const [selectedStaff, setSelectedStaff] = useState('')
  const [assigning, setAssigning] = useState(false)

  useEffect(() => { fetchData() }, [tab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (tab === 'Overview') {
        const { data } = await axios.get('/admin/stats')
        setStats(data.stats)
      }
      if (tab === 'Bookings') {
        const [bookRes, staffRes] = await Promise.all([
          axios.get('/bookings/all'),
          axios.get('/admin/users?role=staff'),
        ])
        setBookings(bookRes.data.bookings)
        setStaffList(staffRes.data.users)
      }
      if (tab === 'Users') {
        const { data } = await axios.get('/admin/users?role=user')
        setUsers(data.users)
      }
      if (tab === 'Staff') {
        const [staffRes, svcRes] = await Promise.all([
          axios.get('/admin/users?role=staff'),
          axios.get('/services'),
        ])
        setUsers(staffRes.data.users)
        setServices(svcRes.data.services)
      }
      if (tab === 'Services') {
        const { data } = await axios.get('/services')
        setServices(data.services)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleUser = async (id) => {
    try {
      const { data } = await axios.put(`/admin/users/${id}/toggle`)
      toast.success(data.message)
      fetchData()
    } catch {
      toast.error('Failed')
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/admin/bookings/${id}/status`, { status })
      toast.success('Status updated')
      fetchData()
    } catch {
      toast.error('Failed')
    }
  }

  const seedServices = async () => {
    try {
      const { data } = await axios.post('/services/seed')
      toast.success(data.message)
      fetchData()
    } catch {
      toast.error('Seed failed')
    }
  }

  const createStaff = async (e) => {
    e.preventDefault()
    try {
      const { data } = await axios.post('/admin/staff', newStaff)
      toast.success('Staff created!')
      setNewStaff({ name:'', email:'', phone:'', password:'', assignedServices:[] })
      setShowStaffForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  // ── Assign Staff to Booking ────────────────────────────────
  const openAssignModal = (booking) => {
    setSelectedStaff(booking.assignedStaff?._id || '')
    setAssignModal({
      bookingId: booking._id,
      bookingRef: booking.bookingId,
      serviceName: booking.service?.name,
      userName: booking.user?.name,
    })
  }

  const handleAssignStaff = async () => {
    if (!selectedStaff) return toast.error('Please select a staff member')
    setAssigning(true)
    try {
      const { data } = await axios.put(`/bookings/${assignModal.bookingId}/assign-staff`, {
        staffId: selectedStaff,
      })
      toast.success(`✅ ${data.message}`)
      setAssignModal(null)
      setSelectedStaff('')
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed')
    } finally {
      setAssigning(false)
    }
  }

  const statusColors = {
    pending:      'badge-pending',
    confirmed:    'badge-confirmed',
    'in-progress':'badge-in-progress',
    completed:    'badge-completed',
    cancelled:    'badge-cancelled',
  }

  return (
    <div className="page-bg min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black">🛠️ Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Manage your entire service platform</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button onClick={seedServices} className="btn-amber text-sm px-4 py-2">🌱 Seed Services</button>
            <button onClick={fetchData} className="btn-secondary text-sm px-4 py-2">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t ? 'text-white' : 'text-gray-400 hover:text-white'}`}
              style={tab === t ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' } : {}}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="card h-28 animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* ── Overview ───────────────────────────────────── */}
            {tab === 'Overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Users',   value: stats.totalUsers,    icon: Users,      color: '#7C3AED' },
                    { label: 'Staff Members', value: stats.totalStaff,    icon: Wrench,     color: '#3B82F6' },
                    { label: 'Services',      value: stats.totalServices, icon: Package,    color: '#10B981' },
                    { label: 'Total Revenue', value: `₹${stats.totalRevenue}`, icon: TrendingUp, color: '#F59E0B' },
                  ].map(s => (
                    <div key={s.label} className="card text-center p-5">
                      <s.icon size={24} className="mx-auto mb-2" style={{ color: s.color }} />
                      <div className="text-2xl font-black">{s.value}</div>
                      <div className="text-gray-400 text-xs mt-1">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3 className="font-bold text-lg mb-4">📊 Booking Breakdown</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {stats.bookingStats?.map(s => (
                      <div key={s._id} className="text-center p-3 rounded-xl"
                        style={{ background: 'rgba(15,12,41,0.5)' }}>
                        <div className="text-2xl font-black">{s.count}</div>
                        <span className={`text-xs capitalize mt-1 inline-block ${statusColors[s._id]}`}>{s._id}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-bold text-lg mb-4">🕐 Recent Bookings</h3>
                  <div className="space-y-3">
                    {stats.recentBookings?.map(b => (
                      <div key={b._id} className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: 'rgba(15,12,41,0.5)' }}>
                        <div>
                          <p className="font-medium text-sm">{b.user?.name} → {b.service?.name}</p>
                          <p className="text-xs text-gray-500">#{b.bookingId}</p>
                        </div>
                        <span className={statusColors[b.status] + ' text-xs'}>{b.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Bookings ───────────────────────────────────── */}
            {tab === 'Bookings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xl">All Bookings ({bookings.length})</h3>
                  {staffList.length === 0 && (
                    <p className="text-yellow-400 text-sm">⚠️ No staff found. Create staff first in Staff tab.</p>
                  )}
                </div>

                {/* Booking Cards */}
                {bookings.map(b => (
                  <div key={b._id} className="card p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                      {/* Left info */}
                      <div className="flex gap-4 items-start flex-1">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                          style={{ background: 'rgba(124,58,237,0.15)' }}>{b.service?.icon}</div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-semibold">{b.service?.name}</span>
                            <span className={statusColors[b.status]}>{b.status}</span>
                            {b.paymentStatus === 'completed' && (
                              <span className="badge-completed">💰 Paid</span>
                            )}
                          </div>
                          <p className="text-xs text-purple-400 mb-1">#{b.bookingId}</p>
                          <div className="text-xs text-gray-400 space-y-0.5">
                            <p>👤 User: <span className="text-white">{b.user?.name}</span> • {b.user?.phone}</p>
                            <p>📅 {new Date(b.scheduledDate).toLocaleDateString('en-IN')} at {b.scheduledTime}</p>
                            <p>📍 {b.address?.city}, {b.address?.state}</p>
                            <p>💳 {b.paymentMethod?.toUpperCase()} · ₹{b.finalCost || b.estimatedCost}</p>
                          </div>

                          {/* Assigned Staff Display */}
                          {b.assignedStaff ? (
                            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                              style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
                              <UserCheck size={12} className="text-blue-400" />
                              <span className="text-blue-300">Staff: <strong>{b.assignedStaff.name}</strong></span>
                              <span className="text-gray-400">• {b.assignedStaff.phone}</span>
                            </div>
                          ) : (
                            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
                              <span className="text-yellow-400">⚠️ No staff assigned</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right actions */}
                      <div className="flex flex-col gap-2 min-w-fit">
                        {/* ── ASSIGN STAFF BUTTON ── */}
                        {!['completed','cancelled'].includes(b.status) && (
                          <button onClick={() => openAssignModal(b)}
                            className="btn-primary text-xs px-4 py-2.5 flex items-center gap-2">
                            <UserCheck size={14} />
                            {b.assignedStaff ? 'Reassign Staff' : 'Assign Staff'}
                          </button>
                        )}

                        {/* Status dropdown */}
                        <select value={b.status}
                          onChange={e => updateStatus(b._id, e.target.value)}
                          className="text-xs rounded-xl px-3 py-2 outline-none cursor-pointer"
                          style={{
                            background: '#1a1740',
                            border: '1px solid rgba(124,58,237,0.3)',
                            color: '#fff',
                          }}>
                          <option value="pending">⏳ Pending</option>
                          <option value="confirmed">✅ Confirmed</option>
                          <option value="in-progress">🔧 In Progress</option>
                          <option value="completed">🎉 Completed</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                {bookings.length === 0 && (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-4">📭</div>
                    <p className="text-gray-400">No bookings yet</p>
                  </div>
                )}
              </div>
            )}

            {/* ── Users ──────────────────────────────────────── */}
            {tab === 'Users' && (
              <div className="card">
                <h3 className="font-bold text-lg mb-4">All Users ({users.length})</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {users.map(u => (
                    <div key={u._id} className="flex items-center justify-between p-4 rounded-xl"
                      style={{ background: 'rgba(15,12,41,0.5)', border: '1px solid rgba(124,58,237,0.15)' }}>
                      <div className="flex items-center gap-3">
                        <img src={u.avatar} alt="" className="w-10 h-10 rounded-xl" />
                        <div>
                          <p className="font-semibold text-sm">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                          <p className="text-xs text-gray-400">{u.phone}</p>
                        </div>
                      </div>
                      <button onClick={() => toggleUser(u._id)}
                        className={`p-2 rounded-lg transition-colors ${
                          u.isActive ? 'text-green-400 hover:bg-green-500/10' : 'text-red-400 hover:bg-red-500/10'}`}>
                        {u.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Staff ──────────────────────────────────────── */}
            {tab === 'Staff' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-xl">Staff Members ({users.length})</h3>
                  <button onClick={() => setShowStaffForm(!showStaffForm)} className="btn-primary text-sm px-4 py-2">
                    <UserPlus size={15} /> Add Staff
                  </button>
                </div>

                {showStaffForm && (
                  <form onSubmit={createStaff} className="card space-y-4">
                    <h4 className="font-bold text-lg">➕ Add New Staff Member</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Full Name *</label>
                        <input placeholder="Ramesh Kumar" value={newStaff.name}
                          onChange={e => setNewStaff({...newStaff, name: e.target.value})}
                          className="input-field" required />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Email *</label>
                        <input type="email" placeholder="ramesh@gmail.com" value={newStaff.email}
                          onChange={e => setNewStaff({...newStaff, email: e.target.value})}
                          className="input-field" required />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Phone (10 digits) *</label>
                        <input placeholder="9876543210" value={newStaff.phone}
                          onChange={e => setNewStaff({...newStaff, phone: e.target.value})}
                          className="input-field" required />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Password *</label>
                        <input type="password" placeholder="Min 6 characters" value={newStaff.password}
                          onChange={e => setNewStaff({...newStaff, password: e.target.value})}
                          className="input-field" required />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-300 mb-2">
                        Assign Services (click to select) *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {services.map(s => (
                          <button key={s._id} type="button"
                            onClick={() => setNewStaff(p => ({
                              ...p,
                              assignedServices: p.assignedServices.includes(s._id)
                                ? p.assignedServices.filter(id => id !== s._id)
                                : [...p.assignedServices, s._id]
                            }))}
                            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                              newStaff.assignedServices.includes(s._id)
                                ? 'text-white' : 'text-gray-400'}`}
                            style={newStaff.assignedServices.includes(s._id)
                              ? { background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' }
                              : { background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
                            {s.icon} {s.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button type="button" onClick={() => setShowStaffForm(false)}
                        className="btn-secondary flex-1 py-3">Cancel</button>
                      <button type="submit" className="btn-success flex-1 py-3">✅ Create Staff</button>
                    </div>
                  </form>
                )}

                {users.length === 0 ? (
                  <div className="text-center py-12 card">
                    <div className="text-5xl mb-4">👤</div>
                    <p className="text-gray-400 mb-4">No staff members yet</p>
                    <button onClick={() => setShowStaffForm(true)} className="btn-primary px-6 py-3">
                      <UserPlus size={16} /> Add First Staff Member
                    </button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {users.map(u => (
                      <div key={u._id} className="card p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <img src={u.avatar} alt="" className="w-12 h-12 rounded-xl" />
                            <div>
                              <p className="font-semibold">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.phone}</p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </div>
                          <button onClick={() => toggleUser(u._id)}
                            className={`text-sm px-3 py-1.5 rounded-lg font-semibold ${
                              u.isActive
                                ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                                : 'bg-red-500/15 text-red-400 border border-red-500/30'}`}>
                            {u.isActive ? '✅ Active' : '❌ Inactive'}
                          </button>
                        </div>
                        {u.assignedServices?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {u.assignedServices.map(s => (
                              <span key={s._id || s} className="text-xs px-2 py-0.5 rounded-full"
                                style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA' }}>
                                {s.icon} {s.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Services ───────────────────────────────────── */}
            {tab === 'Services' && (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-xl">Services ({services.length})</h3>
                  <button onClick={seedServices} className="btn-amber text-sm px-4 py-2">🌱 Reseed All</button>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  {services.map(s => (
                    <div key={s._id} className="p-4 rounded-xl"
                      style={{ background: 'rgba(15,12,41,0.5)', border: '1px solid rgba(124,58,237,0.15)' }}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{s.icon}</span>
                        <div>
                          <p className="font-semibold text-sm">{s.name}</p>
                          <p className="text-xs text-gray-400">{s.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>₹{s.price.min}–₹{s.price.max}</span>
                        <span>⭐ {s.rating} • {s.totalBookings} bookings</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── ASSIGN STAFF MODAL ─────────────────────────────── */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="card w-full max-w-md p-7 relative">

            {/* Close button */}
            <button onClick={() => setAssignModal(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
              <X size={20} />
            </button>

            {/* Modal header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'linear-gradient(135deg,#3B82F6,#7C3AED)' }}>
                <UserCheck size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold">Assign Staff Member</h3>
              <p className="text-gray-400 text-sm mt-1">
                Booking <span className="text-purple-400">#{assignModal.bookingRef}</span>
              </p>
              <p className="text-gray-300 text-sm">
                Service: <strong>{assignModal.serviceName}</strong>
              </p>
              <p className="text-gray-400 text-sm">
                User: {assignModal.userName}
              </p>
            </div>

            {/* Staff list */}
            {staffList.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-yellow-400 mb-3">⚠️ No staff members found!</p>
                <p className="text-gray-400 text-sm">Go to Staff tab and create a staff member first.</p>
                <button onClick={() => { setAssignModal(null); setTab('Staff') }}
                  className="btn-primary mt-4 px-5 py-2.5 text-sm">
                  Go to Staff Tab →
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-5 max-h-60 overflow-y-auto">
                  {staffList.map(staff => (
                    <button key={staff._id}
                      onClick={() => setSelectedStaff(staff._id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left border-2 ${
                        selectedStaff === staff._id
                          ? 'border-purple-500' : 'border-transparent hover:border-purple-900/50'
                      }`}
                      style={selectedStaff === staff._id
                        ? { background: 'rgba(124,58,237,0.2)' }
                        : { background: 'rgba(15,12,41,0.5)' }}>
                      <img src={staff.avatar} alt="" className="w-10 h-10 rounded-xl flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{staff.name}</p>
                        <p className="text-xs text-gray-400">{staff.phone}</p>
                      </div>
                      {selectedStaff === staff._id && (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: '#7C3AED' }}>
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                      {!staff.isActive && (
                        <span className="text-xs text-red-400 flex-shrink-0">Inactive</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setAssignModal(null)}
                    className="btn-secondary flex-1 py-3">Cancel</button>
                  <button onClick={handleAssignStaff}
                    disabled={!selectedStaff || assigning}
                    className="btn-primary flex-1 py-3 disabled:opacity-40">
                    {assigning ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Assigning...
                      </span>
                    ) : (
                      <><UserCheck size={16} /> Assign Staff</>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}