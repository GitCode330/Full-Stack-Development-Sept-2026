const request = require('supertest');
const app = require('../../src/app');
const { connect, clearDatabase, closeDatabase } = require('../db');
const RoomType = require('../../src/models/RoomType');
const Room = require('../../src/models/Room');

let roomTypeId;
let roomId;

beforeAll(async () => {
  await connect();
  const rt = await RoomType.create({ name: 'Double', basePrice: 100, capacity: 2 });
  roomTypeId = rt._id;
  const room = await Room.create({ roomNumber: '101', roomType: rt._id, floor: 1 });
  roomId = room._id;
});

afterAll(async () => await closeDatabase());

beforeEach(async () => {
  const Booking = require('../../src/models/Booking');
  const User = require('../../src/models/User');
  await Booking.deleteMany({});
  await User.deleteMany({});
});

test('full user journey: register → search → book → view → cancel', async () => {
  // 1. Register
  const reg = await request(app).post('/api/auth/register').send({
    name: 'Journey Tester', email: 'journey@test.com', password: 'Password123!',
  });
  expect(reg.status).toBe(201);
  const token = reg.body.token;

  // 2. Search rooms (public)
  const search = await request(app).get('/api/rooms?checkIn=2027-07-01&checkOut=2027-07-04');
  expect(search.status).toBe(200);
  expect(search.body.rooms.length).toBe(1);

  // 3. Book the room
  const book = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${token}`)
    .send({ roomId, checkInDate: '2027-07-01', checkOutDate: '2027-07-04', guests: 2 });
  expect(book.status).toBe(201);
  const bookingId = book.body.booking._id;

  // 4. Verify the booking is in "My Bookings"
  const my = await request(app)
    .get('/api/bookings/me')
    .set('Authorization', `Bearer ${token}`);
  expect(my.status).toBe(200);
  expect(my.body.bookings.length).toBe(1);
  expect(my.body.bookings[0]._id).toBe(bookingId);

  // 5. Cancel the booking
  const cancel = await request(app)
    .delete(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${token}`);
  expect(cancel.status).toBe(200);

  // 6. Verify the room is available again for those dates
  const reSearch = await request(app).get('/api/rooms?checkIn=2027-07-01&checkOut=2027-07-04');
  expect(reSearch.body.rooms.length).toBe(1);
});