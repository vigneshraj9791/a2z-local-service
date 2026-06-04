// ============================================================
// FILE: backend/routes/staffRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Get staff profile & stats
router.get('/profile', protect, authorize('staff'), async (req, res) => {
  try {
    const staff = await User.findById(req.user._id).populate('assignedServices', 'name category icon');
    const bookings = await Booking.find({ assignedStaff: req.user._id });
    const completed = bookings.filter(b => b.status === 'completed').length;
    const pending = bookings.filter(b => ['pending', 'confirmed', 'in-progress'].includes(b.status)).length;
    const totalEarnings = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.finalCost, 0);

    res.json({ success: true, staff, stats: { total: bookings.length, completed, pending, totalEarnings } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update booking to in-progress
router.put('/bookings/:id/start', protect, authorize('staff'), async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, assignedStaff: req.user._id },
      { status: 'in-progress' },
      { new: true }
    ).populate('user', 'name phone email').populate('service', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Work started!', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
