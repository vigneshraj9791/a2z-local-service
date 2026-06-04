// ============================================================
// FILE: backend/scripts/seedAdmin.js
// Run: node scripts/seedAdmin.js
// ============================================================
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const User    = require('../models/User');
const Service = require('../models/Service');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/local-service-system';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // ── Create Admin ─────────────────────────────────────────
    const existingAdmin = await User.findOne({ email: 'admin@a2zlocal.com' });
    if (!existingAdmin) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@a2zlocal.com',
        phone: '9000000000',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin created: admin@a2zlocal.com / admin123');
    } else {
      console.log('ℹ️  Admin already exists');
    }

    // ── Create Demo Staff ─────────────────────────────────────
    const existingStaff = await User.findOne({ email: 'staff@a2zlocal.com' });
    if (!existingStaff) {
      await User.create({
        name: 'Ramesh Kumar',
        email: 'staff@a2zlocal.com',
        phone: '9111111111',
        password: 'staff123',
        role: 'staff',
      });
      console.log('✅ Staff created: staff@a2zlocal.com / staff123');
    }

    // ── Create Demo User ──────────────────────────────────────
    const existingUser = await User.findOne({ email: 'user@a2zlocal.com' });
    if (!existingUser) {
      await User.create({
        name: 'Demo User',
        email: 'user@a2zlocal.com',
        phone: '9222222222',
        password: 'user123',
        role: 'user',
        address: { street: '12, MG Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      });
      console.log('✅ User created: user@a2zlocal.com / user123');
    }

    // ── Seed Services with FIXED PRICES ──────────────────────
    await Service.deleteMany({});
    const services = [
      { name: 'Pipe Leak Fix',          category: 'Plumbing',         description: 'Fix pipe leaks, burst pipes, and water connections professionally',  price: 499,  icon: '🔧', duration: '1-3 hours', rating: 4.7 },
      { name: 'Tap & Faucet Repair',    category: 'Plumbing',         description: 'Repair or replace taps, faucets, and washers at your home',          price: 299,  icon: '🚿', duration: '30-60 min', rating: 4.5 },
      { name: 'Wiring & Switchboard',   category: 'Electrical',       description: 'Electrical wiring, switchboard installation & repair by experts',     price: 699,  icon: '⚡', duration: '1-4 hours', rating: 4.8 },
      { name: 'Fan Installation',       category: 'Electrical',       description: 'Install ceiling fans, exhaust fans, and table fans safely',           price: 349,  icon: '🌀', duration: '30-60 min', rating: 4.6 },
      { name: 'Home Deep Cleaning',     category: 'Cleaning',         description: 'Full house deep cleaning with professional equipment and team',       price: 1999, icon: '🧹', duration: '3-6 hours', rating: 4.9 },
      { name: 'Sofa & Carpet Cleaning', category: 'Cleaning',         description: 'Deep clean sofas, mattresses, and carpets with steam cleaning',      price: 899,  icon: '🛋️', duration: '2-4 hours', rating: 4.7 },
      { name: 'Door & Window Repair',   category: 'Carpentry',        description: 'Repair or install doors, windows, and hinges at your home',          price: 599,  icon: '🚪', duration: '1-3 hours', rating: 4.5 },
      { name: 'Furniture Assembly',     category: 'Carpentry',        description: 'Assemble flat-pack furniture and cabinets with care',                 price: 449,  icon: '🪑', duration: '1-3 hours', rating: 4.4 },
      { name: 'Wall Painting',          category: 'Painting',         description: 'Interior and exterior wall painting with quality paints',             price: 1499, icon: '🎨', duration: 'Per day',   rating: 4.6 },
      { name: 'AC Service & Repair',    category: 'AC Repair',        description: 'AC gas refill, servicing, cleaning, and full repair',                 price: 799,  icon: '❄️', duration: '1-3 hours', rating: 4.8 },
      { name: 'Washing Machine Repair', category: 'Appliance Repair', description: 'Repair all brands of washing machines — front load and top load',    price: 549,  icon: '🫧', duration: '1-2 hours', rating: 4.5 },
      { name: 'Pest Control',           category: 'Pest Control',     description: 'Remove cockroaches, termites, rats and all pests permanently',       price: 999,  icon: '🐛', duration: '2-4 hours', rating: 4.7 },
    ];
    await Service.insertMany(services);
    console.log(`✅ ${services.length} services seeded with fixed prices`);

    console.log('\n🎉 Seed complete!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🏢 A2Z Local Service Company');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 Login Credentials:');
    console.log('   Admin  → admin@a2zlocal.com / admin123');
    console.log('   Staff  → staff@a2zlocal.com / staff123');
    console.log('   User   → user@a2zlocal.com  / user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seedData();
