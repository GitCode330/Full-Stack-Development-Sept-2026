require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const RoomType = require('../models/RoomType');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

async function seed() {
  await connectDB();
  console.log('Clearing collections...');
  await Promise.all([
    User.deleteMany({}),
    RoomType.deleteMany({}),
    Room.deleteMany({}),
    Booking.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@hotel.test',
    passwordHash: 'Admin123!',
    role: 'admin',
  });

  const staff = await User.create({
    name: 'Sam Staff',
    email: 'staff@hotel.test',
    passwordHash: 'Staff123!',
    role: 'staff',
  });

  const guest = await User.create({
    name: 'Gina Guest',
    email: 'guest@hotel.test',
    passwordHash: 'Guest123!',
    role: 'guest',
  });

  const [single, double, suite] = await RoomType.create([
    { name: 'Single', basePrice: 80, capacity: 1, amenities: ['WiFi', 'TV'] },
    { name: 'Double', basePrice: 120, capacity: 2, amenities: ['WiFi', 'TV', 'Minibar'] },
    { name: 'Suite', basePrice: 250, capacity: 4, amenities: ['WiFi', 'TV', 'Minibar', 'Jacuzzi'] },
  ]);

  await Room.create([
    { roomNumber: '101', roomType: single._id, floor: 1 },
    { roomNumber: '102', roomType: single._id, floor: 1 },
    { roomNumber: '201', roomType: double._id, floor: 2 },
    { roomNumber: '202', roomType: double._id, floor: 2 },
    { roomNumber: '301', roomType: suite._id, floor: 3 },
    { roomNumber: '302', roomType: suite._id, floor: 3, status: 'maintenance' },
  ]);

  const room201 = await Room.findOne({ roomNumber: '201' });

  await Booking.create({
    user: guest._id,
    room: room201._id,
    checkInDate: new Date('2026-12-10'),
    checkOutDate: new Date('2026-12-14'),
    guests: 2,
    totalPrice: 4 * 120,
    status: 'confirmed',
  });

  console.log('✅ Seed complete');
  console.log('Test accounts:');
  console.log('  admin@hotel.test  / Admin123!');
  console.log('  staff@hotel.test  / Staff123!');
  console.log('  guest@hotel.test  / Guest123!');

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});