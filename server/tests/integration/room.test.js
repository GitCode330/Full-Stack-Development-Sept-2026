const request = require('supertest');
const app = require('../../src/app');
const { connect, clearDatabase, closeDatabase } = require('../db');
const User = require('../../src/models/User');
const RoomType = require('../../src/models/RoomType');

let guestToken;
let adminToken;
let roomTypeId;

beforeAll(async () => {
  await connect();
  const rt = await RoomType.create({ name: 'Suite', basePrice: 200, capacity: 4 });
  roomTypeId = rt._id;

  const guestRes = await request(app).post('/api/auth/register').send({
    name: 'Guest', email: 'g@test.com', password: 'Password123!',
  });
  guestToken = guestRes.body.token;

  await User.create({
    name: 'Admin', email: 'a@test.com', passwordHash: 'Admin123!', role: 'admin',
  });
  const adminRes = await request(app).post('/api/auth/login').send({
    email: 'a@test.com', password: 'Admin123!',
  });
  adminToken = adminRes.body.token;
});

afterAll(async () => await closeDatabase());

beforeEach(async () => {
  const Room = require('../../src/models/Room');
  await Room.deleteMany({});
});

describe('POST /api/rooms — RBAC', () => {
  test('guest cannot create room (403)', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ roomNumber: '999', roomType: roomTypeId, floor: 9 });
    expect(res.status).toBe(403);
  });

  test('admin can create room (201)', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roomNumber: '999', roomType: roomTypeId, floor: 9 });
    expect(res.status).toBe(201);
    expect(res.body.room.roomNumber).toBe('999');
  });
});

describe('GET /api/rooms — public read', () => {
  test('lists rooms without auth', async () => {
    await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roomNumber: '101', roomType: roomTypeId, floor: 1 });

    const res = await request(app).get('/api/rooms');
    expect(res.status).toBe(200);
    expect(res.body.rooms.length).toBe(1);
  });
});

describe('PUT / DELETE /api/rooms/:id — admin only', () => {
  let roomId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roomNumber: '555', roomType: roomTypeId, floor: 5 });
    roomId = res.body.room._id;
  });

  test('admin can update room', async () => {
    const res = await request(app)
      .put(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ floor: 6, priceOverride: 250 });
    expect(res.status).toBe(200);
    expect(res.body.room.floor).toBe(6);
    expect(res.body.room.priceOverride).toBe(250);
  });

  test('guest cannot update room', async () => {
    const res = await request(app)
      .put(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${guestToken}`)
      .send({ floor: 6 });
    expect(res.status).toBe(403);
  });

  test('admin can delete room', async () => {
    const res = await request(app)
      .delete(`/api/rooms/${roomId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});