// ============================================================
// FILE: backend/controllers/adminController.js
// ============================================================
const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// ─── GET DASHBOARD STATS ──────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStaff, totalServices, totalBookings] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'staff' }),
      Service.countDocuments({ isActive: true }),
      Booking.countDocuments(),
    ]);

    const bookingStats = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const revenueStats = await Booking.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$finalCost' } } },
    ]);

    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('service', 'name category')
      .sort({ createdAt: -1 })
      .limit(5);

    const monthlyBookings = await Booking.aggregate([
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$finalCost' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, totalStaff, totalServices, totalBookings,
        bookingStats,
        totalRevenue: revenueStats[0]?.total || 0,
        recentBookings,
        monthlyBookings,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET ALL USERS ────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    let filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── CREATE STAFF ─────────────────────────────────────────────
const createStaff = async (req, res) => {
  try {
    const { name, email, phone, password, assignedServices } = req.body;
    const existing = await User.findOne({ $or: [{ email }, { phone }] });
    if (existing) return res.status(400).json({ success: false, message: 'Email or phone already exists' });

    const staff = await User.create({ name, email, phone, password, role: 'staff', assignedServices });
    res.status(201).json({ success: true, message: 'Staff member created!', user: staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── TOGGLE USER STATUS ───────────────────────────────────────
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── UPDATE BOOKING STATUS (Admin) ────────────────────────────
const updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    ).populate('user', 'name email').populate('service', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Booking status updated', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboardStats, getAllUsers, createStaff, toggleUserStatus, updateBookingStatus };
