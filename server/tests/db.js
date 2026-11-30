const mongoose = require('mongoose');

function uniqueDbUri() {
  const host = process.env.TEST_DB_URI || 'mongodb://localhost:27018';
  const suffix = process.env.JEST_WORKER_ID || Math.floor(Math.random() * 1000000);
  return `${host}/hotel_booking_test_${suffix}`;
}

async function connect() {
  await mongoose.connect(uniqueDbUri());
  console.log(`[test-db] connected to ${mongoose.connection.name}`);
}

async function clearDatabase() {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
}

async function closeDatabase() {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
}

module.exports = { connect, clearDatabase, closeDatabase };