const request = require('supertest');
const app = require('../../src/app');
const { connect, clearDatabase, closeDatabase } = require('../db');
const User = require('../../src/models/User');
const Room = require('../../src/models/Room');
const RoomType = require('../../src/models/RoomType');

let guestToken;
let adminToken;
let roomId;
let roomTypeId;

beforeAll(async () => {
  await connect();

  // Create room type
  const rt = await RoomType.create({
    name: 'Double', basePrice: 120, capacity: 2, amenities: ['WiFi'],
  });
  roomTypeId = rt._id;

  // Create a room
  const room = await Room.create({
    roomNumber: '101', roomType: rt._id, floor: 1, status: 'available',
  });
  roomId = room._id;

  // Register guest and admin, get tokens
  const guestRes = await request(app).post('/api/auth/register').send({
    name: 'Guest', email: 'guest@test.com', password: 'Password123!',
  });
  guestToken = guestRes.body.token;

  await User.create({
    name: 'Admin', email: 'admin@test.com', passwordHash: 'Admin123!', role: 'admin',
  });
  const adminRes = await request(app).post('/api/auth/login').send({
    email: 'admin@test.com', password: 'Admin123!',
  });
  adminToken = adminRes.body.token;
});

afterAll(async () => await closeDatabase());

beforeEach(async () => {
  // Clean bookings between tests, keep users/rooms
  const Booking = require('../../src/models/Booking');
  await Booking.deleteMany({});
});

describe('POST /api/bookings — happy path', () => {
  test('creates a booking and computes total price', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({
        roomId,
        checkInDate: '2027-06-01',
        checkOutDate: '2027-06-04',   // 3 nights × $120 = $360
        guests: 2,
      });
    expect(res.status).toBe(201);
    expect(res.body.booking.totalPrice).toBe(360);
    expect(res.body.booking.status).toBe('confirmed');
  });
});

describe('POST /api/bookings — overlap prevention (critical)', () => {
  test('rejects a second overlapping booking with 409', async () => {
    // First booking: June 1 → June 4
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1 });

    // Overlapping: June 3 → June 6
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-03', checkOutDate: '2027-06-06', guests: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/not available/i);
  });

  test('allows adjacent booking (checkOut day = next checkIn)', async () => {
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1 });

    // Adjacent: starts on June 4
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-04', checkOutDate: '2027-06-07', guests: 1 });

    expect(res.status).toBe(201);
  });
});

describe('POST /api/bookings — validations', () => {
  test('rejects checkOut before checkIn with 400', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-10', checkOutDate: '2027-06-05', guests: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/check out date must be after check in/i);
  });

  test('rejects capacity violation with 400', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 99 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/capacity/i);
  });

  test('rejects booking in the past with 400', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2020-01-01', checkOutDate: '2020-01-03', guests: 1 });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/bookings — RBAC', () => {
  test('rejects unauthenticated request with 401', async () => {
    const res = await request(app).post('/api/bookings').send({
      roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1,
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/bookings (admin only)', () => {
  test('guest receives 403', async () => {
    const res = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`);
    expect(res.status).toBe(403);
  });

  test('admin receives 200 with all bookings', async () => {
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1 });

    const res = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.bookings.length).toBe(1);
  });
});

describe('PATCH /api/bookings/:id/status — state machine', () => {
  test('rejects illegal transition confirmed → checked_out with 400', async () => {
    const bookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1 });

    const res = await request(app)
      .patch(`/api/bookings/${bookingRes.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'checked_out' });

    expect(res.status).toBe(400);
  });

  test('allows legal transition confirmed → checked_in', async () => {
    const bookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomId, checkInDate: '2027-06-01', checkOutDate: '2027-06-04', guests: 1 });

    const res = await request(app)
      .patch(`/api/bookings/${bookingRes.body.booking._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'checked_in' });

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('checked_in');
  });
});