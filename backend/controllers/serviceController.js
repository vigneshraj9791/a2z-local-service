// ============================================================
// FILE: backend/controllers/serviceController.js
// ============================================================
const Service = require('../models/Service');

// GET all services
const getServices = async (req, res) => {
  try {
    const { category, search } = req.query;
    let filter = { isActive: true };
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const services = await Service.find(filter).populate('assignedStaff', 'name email phone avatar');
    res.json({ success: true, count: services.length, services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET single service
const getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('assignedStaff', 'name email phone avatar');
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CREATE service (admin only)
const createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, message: 'Service created', service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE service (admin only)
const updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: 'Service updated', service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE service (admin only)
const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: 'Service deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Seed default services with FIXED PRICES
const seedServices = async (req, res) => {
  try {
    const defaultServices = [
      { name: 'Pipe Leak Fix',          category: 'Plumbing',         description: 'Fix pipe leaks, burst pipes, and water connections professionally',  price: 499,  icon: '🔧', duration: '1-3 hours',   rating: 4.7 },
      { name: 'Tap & Faucet Repair',    category: 'Plumbing',         description: 'Repair or replace taps, faucets, and washers at your home',          price: 299,  icon: '🚿', duration: '30-60 min',   rating: 4.5 },
      { name: 'Wiring & Switchboard',   category: 'Electrical',       description: 'Electrical wiring, switchboard installation & repair by experts',     price: 699,  icon: '⚡', duration: '1-4 hours',   rating: 4.8 },
      { name: 'Fan Installation',       category: 'Electrical',       description: 'Install ceiling fans, exhaust fans, and table fans safely',           price: 349,  icon: '🌀', duration: '30-60 min',   rating: 4.6 },
      { name: 'Home Deep Cleaning',     category: 'Cleaning',         description: 'Full house deep cleaning with professional equipment and team',       price: 1999, icon: '🧹', duration: '3-6 hours',   rating: 4.9 },
      { name: 'Sofa & Carpet Cleaning', category: 'Cleaning',         description: 'Deep clean sofas, mattresses, and carpets with steam cleaning',      price: 899,  icon: '🛋️', duration: '2-4 hours',   rating: 4.7 },
      { name: 'Door & Window Repair',   category: 'Carpentry',        description: 'Repair or install doors, windows, and hinges at your home',          price: 599,  icon: '🚪', duration: '1-3 hours',   rating: 4.5 },
      { name: 'Furniture Assembly',     category: 'Carpentry',        description: 'Assemble flat-pack furniture and cabinets with care',                 price: 449,  icon: '🪑', duration: '1-3 hours',   rating: 4.4 },
      { name: 'Wall Painting',          category: 'Painting',         description: 'Interior and exterior wall painting with quality paints',             price: 1499, icon: '🎨', duration: 'Per day',     rating: 4.6 },
      { name: 'AC Service & Repair',    category: 'AC Repair',        description: 'AC gas refill, servicing, cleaning, and full repair',                 price: 799,  icon: '❄️', duration: '1-3 hours',   rating: 4.8 },
      { name: 'Washing Machine Repair', category: 'Appliance Repair', description: 'Repair all brands of washing machines — front load and top load',    price: 549,  icon: '🫧', duration: '1-2 hours',   rating: 4.5 },
      { name: 'Pest Control',           category: 'Pest Control',     description: 'Remove cockroaches, termites, rats and all pests permanently',       price: 999,  icon: '🐛', duration: '2-4 hours',   rating: 4.7 },
    ];

    await Service.deleteMany({});
    const services = await Service.insertMany(defaultServices);
    res.json({ success: true, message: `✅ ${services.length} services seeded with fixed prices`, services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getServices, getService, createService, updateService, deleteService, seedServices };
