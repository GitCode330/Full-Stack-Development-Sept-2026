const request = require('supertest');
const app = require('../../src/app');
const { connect, clearDatabase, closeDatabase } = require('../db');

beforeAll(async () => await connect());
afterEach(async () => await clearDatabase());
afterAll(async () => await closeDatabase());

describe('POST /api/auth/register', () => {
  test('creates a new user and returns a JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice', email: 'alice@test.com', password: 'Password123!',
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('alice@test.com');
    expect(res.body.user.role).toBe('guest');       // default role
    expect(res.body.user.passwordHash).toBeUndefined(); // never leaked
  });

  test('rejects duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob', email: 'bob@test.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob2', email: 'bob@test.com', password: 'Other123!',
    });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/email already exists/i);
  });

  test('rejects short password with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Short', email: 'short@test.com', password: 'abc',
    });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  test('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Carol', email: 'carol@test.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'carol@test.com', password: 'Password123!',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Dave', email: 'dave@test.com', password: 'Password123!',
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'dave@test.com', password: 'WrongPassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid credentials/i);
  });
});

describe('GET /api/auth/me', () => {
  let token;

  beforeEach(async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Eve', email: 'eve@test.com', password: 'Password123!',
    });
    token = reg.body.token;
  });

  test('returns current user with valid token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('eve@test.com');
  });

  test('rejects with 401 when no token provided', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('rejects with 401 when token is malformed', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });
});