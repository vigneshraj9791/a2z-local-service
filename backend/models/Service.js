// ============================================================
// FILE: backend/models/Service.js
// ============================================================
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Painting', 'AC Repair', 'Appliance Repair', 'Pest Control', 'Gardening', 'Security'],
  },
  description: { type: String, required: true },
  price: { type: Number, required: true }, // FIXED PRICE only
  duration: { type: String, default: '1-2 hours' },
  icon: { type: String, default: '🔧' },
  image: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  rating: { type: Number, default: 4.5, min: 1, max: 5 },
  totalBookings: { type: Number, default: 0 },
  assignedStaff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Service', serviceSchema);
