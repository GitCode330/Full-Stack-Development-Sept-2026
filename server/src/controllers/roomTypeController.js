const RoomType = require('../models/RoomType');

// GET /api/roomtypes
async function listRoomTypes(_req, res, next) {
  try {
    const roomTypes = await RoomType.find().sort({ basePrice: 1 });
    return res.json({ count: roomTypes.length, roomTypes });
  } catch (err) {
    next(err);
  }
}

// POST /api/roomtypes  (admin)
async function createRoomType(req, res, next) {
  try {
    const { name, basePrice, capacity, amenities, description } = req.body;
    if (!name || basePrice === undefined || !capacity) {
      return res.status(400).json({ error: 'name, basePrice and capacity are required' });
    }
    const roomType = await RoomType.create({ name, basePrice, capacity, amenities, description });
    return res.status(201).json({ roomType });
  } catch (err) {
    next(err);
  }
}

module.exports = { listRoomTypes, createRoomType };