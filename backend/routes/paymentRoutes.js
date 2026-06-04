// ============================================================
// FILE: backend/routes/paymentRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Booking = require('../models/Booking');

// GET payment details for a booking
router.get('/:bookingId', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('service', 'name price')
      .populate('user', 'name email phone');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Record UPI or cash payment (no online portal - just records it)
router.post('/record', protect, async (req, res) => {
  try {
    const { bookingId, paymentMethod, upiId, amount, transactionNote } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Just update payment method choice - actual payment done offline
    booking.paymentMethod = paymentMethod;
    booking.finalCost = amount || booking.estimatedCost;
    booking.notes = transactionNote || booking.notes;
    await booking.save();

    res.json({
      success: true,
      message: paymentMethod === 'upi'
        ? `✅ UPI payment of ₹${amount} to be paid at ${upiId} recorded`
        : `✅ Cash payment of ₹${amount} recorded`,
      booking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
