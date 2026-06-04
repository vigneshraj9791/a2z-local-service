// ============================================================
// FILE: backend/controllers/bookingController.js
// ============================================================
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { generateOTP } = require('../utils/generateOTP');
const { sendOTPEmail, sendBookingConfirmation } = require('../utils/sendEmail');

// ─── CREATE BOOKING ───────────────────────────────────────────
// POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { serviceId, scheduledDate, scheduledTime, address, problem, paymentMethod, estimatedCost } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    // Find an available staff member for this service category
    const staffMember = await User.findOne({
      role: 'staff',
      isActive: true,
      assignedServices: serviceId,
    });

    const booking = await Booking.create({
      user: req.user._id,
      service: serviceId,
      assignedStaff: staffMember ? staffMember._id : null,
      scheduledDate,
      scheduledTime,
      address,
      problem,
      paymentMethod,
      estimatedCost: estimatedCost || service.price.min,
      status: staffMember ? 'confirmed' : 'pending',
    });

    // Update service booking count
    await Service.findByIdAndUpdate(serviceId, { $inc: { totalBookings: 1 } });

    // Send confirmation email
    await sendBookingConfirmation({
      to: req.user.email,
      booking,
      serviceName: service.name,
      userName: req.user.name,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('service', 'name category icon price')
      .populate('assignedStaff', 'name phone avatar');

    res.status(201).json({
      success: true,
      message: '🎉 Booking created successfully!',
      booking: populatedBooking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET MY BOOKINGS ──────────────────────────────────────────
// GET /api/bookings/my
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service', 'name category icon price duration')
      .populate('assignedStaff', 'name phone email avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET SINGLE BOOKING ───────────────────────────────────────
// GET /api/bookings/:id
const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service')
      .populate('user', 'name email phone avatar')
      .populate('assignedStaff', 'name phone email avatar');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Access check
    if (req.user.role === 'user' && booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── CANCEL BOOKING ───────────────────────────────────────────
// PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${booking.status} booking` });
    }
    booking.status = 'cancelled';
    await booking.save();
    res.json({ success: true, message: 'Booking cancelled', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── RATE BOOKING ─────────────────────────────────────────────
// PUT /api/bookings/:id/rate
const rateBooking = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'completed') return res.status(400).json({ success: false, message: 'Can only rate completed bookings' });

    booking.rating = rating;
    booking.review = review;
    await booking.save();

    // Update service rating
    const bookings = await Booking.find({ service: booking.service, rating: { $ne: null } });
    const avgRating = bookings.reduce((sum, b) => sum + b.rating, 0) / bookings.length;
    await Service.findByIdAndUpdate(booking.service, { rating: avgRating.toFixed(1) });

    res.json({ success: true, message: 'Thank you for your feedback! ⭐', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GENERATE COMPLETION OTP ──────────────────────────────────
// POST /api/bookings/:id/generate-otp
const generateCompletionOTP = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('user', 'email name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Only assigned staff or admin can trigger
    if (req.user.role === 'staff' && booking.assignedStaff?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const otp = generateOTP();
    booking.completionOtp = otp;
    booking.status = 'in-progress';
    await booking.save();

    // Delete any previous OTP for this booking
    await OTP.deleteMany({ email: booking.user.email, type: 'completion' });

    // Save new OTP
    await OTP.create({ email: booking.user.email, otp, type: 'completion' });

    // Send OTP to user's email
    const sent = await sendOTPEmail({
      to: booking.user.email,
      otp,
      type: 'completion',
      bookingId: booking.bookingId,
    });

    res.json({
      success: true,
      message: sent
        ? `✅ OTP sent to ${booking.user.email}`
        : `⚠️ Email not configured. OTP: ${otp} (dev mode)`,
      // In production, don't return OTP. For dev/college purposes:
      otp: process.env.NODE_ENV === 'development' ? otp : undefined,
      bookingId: booking.bookingId,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── VERIFY COMPLETION OTP ────────────────────────────────────
// POST /api/bookings/:id/verify-otp
const verifyCompletionOTP = async (req, res) => {
  try {
    const { otp, finalCost } = req.body;
    const booking = await Booking.findById(req.params.id).populate('user', 'email name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.completionOtp !== otp) {
      return res.status(400).json({ success: false, message: '❌ Invalid OTP. Please check again.' });
    }

    booking.status = 'completed';
    booking.otpVerified = true;
    booking.paymentStatus = 'completed';
    booking.finalCost = finalCost || booking.estimatedCost;
    booking.completionOtp = null;
    await booking.save();

    res.json({
      success: true,
      message: '🎉 Work completed and payment confirmed!',
      booking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET ALL BOOKINGS (Admin) ─────────────────────────────────
// GET /api/bookings/all
const getAllBookings = async (req, res) => {
  try {
    const { status, date } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.scheduledDate = { $gte: start, $lt: end };
    }
    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('service', 'name category icon')
      .populate('assignedStaff', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── STAFF: Get assigned bookings ─────────────────────────────
// GET /api/bookings/staff-bookings
const getStaffBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ assignedStaff: req.user._id })
      .populate('user', 'name phone email address')
      .populate('service', 'name category icon price')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN: Assign staff ──────────────────────────────────────
// PUT /api/bookings/:id/assign-staff
const assignStaff = async (req, res) => {
  try {
    const { staffId } = req.body;
    const staff = await User.findOne({ _id: staffId, role: 'staff' });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { assignedStaff: staffId, status: 'confirmed' },
      { new: true }
    ).populate('service', 'name').populate('assignedStaff', 'name phone');

    res.json({ success: true, message: `Staff ${staff.name} assigned`, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createBooking, getMyBookings, getBooking, cancelBooking, rateBooking,
  generateCompletionOTP, verifyCompletionOTP, getAllBookings,
  getStaffBookings, assignStaff,
};
