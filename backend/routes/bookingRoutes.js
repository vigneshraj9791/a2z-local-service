// ============================================================
// FILE: backend/routes/bookingRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const {
  createBooking, getMyBookings, getBooking, cancelBooking, rateBooking,
  generateCompletionOTP, verifyCompletionOTP, getAllBookings,
  getStaffBookings, assignStaff,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

// User routes
router.post('/', protect, authorize('user'), createBooking);
router.get('/my', protect, authorize('user'), getMyBookings);
router.put('/:id/cancel', protect, authorize('user'), cancelBooking);
router.put('/:id/rate', protect, authorize('user'), rateBooking);
router.post('/:id/verify-otp', protect, authorize('user'), verifyCompletionOTP);

// Staff routes
router.get('/staff-bookings', protect, authorize('staff', 'admin'), getStaffBookings);
router.post('/:id/generate-otp', protect, authorize('staff', 'admin'), generateCompletionOTP);

// Admin routes
router.get('/all', protect, authorize('admin'), getAllBookings);
router.put('/:id/assign-staff', protect, authorize('admin'), assignStaff);

// Shared
router.get('/:id', protect, getBooking);

module.exports = router;
