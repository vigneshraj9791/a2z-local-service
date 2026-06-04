// ============================================================
// FILE: backend/routes/adminRoutes.js
// ============================================================
const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, createStaff, toggleUserStatus, updateBookingStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.post('/staff', createStaff);
router.put('/users/:id/toggle', toggleUserStatus);
router.put('/bookings/:id/status', updateBookingStatus);

module.exports = router;
