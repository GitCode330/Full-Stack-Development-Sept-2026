const Room = require('../models/Room');
const RoomType = require('../models/RoomType');
const { findBookedRoomIds } = require('../utils/availability');

// GET /api/rooms?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&status=available
async function listRooms(req, res, next) {
  try {
    const { checkIn, checkOut, status } = req.query;
    const filter = {};

    if (status) filter.status = status;

    // If date range supplied, exclude rooms that have a conflicting booking
    if (checkIn && checkOut) {
      const inDate = new Date(checkIn);
      const outDate = new Date(checkOut);

      if (isNaN(inDate) || isNaN(outDate)) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
      }
      if (outDate <= inDate) {
        return res.status(400).json({ error: 'Check out date must be after check in date' });
      }

      const conflictedRoomIds = await findBookedRoomIds(inDate, outDate);
      filter._id = { $nin: conflictedRoomIds };
      // Only show rooms that are operationally available
      filter.status = filter.status || 'available';
    }

    const rooms = await Room.find(filter).populate('roomType').sort({ roomNumber: 1 });
    return res.json({ count: rooms.length, rooms });
  } catch (err) {
    next(err);
  }
}

// GET /api/rooms/:id
async function getRoom(req, res, next) {
  try {
    const room = await Room.findById(req.params.id).populate('roomType');
    if (!room) return res.status(404).json({ error: 'Room not found' });
    return res.json({ room });
  } catch (err) {
    // Invalid ObjectId shape
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid room id' });
    }
    next(err);
  }
}

// POST /api/rooms  (admin)
async function createRoom(req, res, next) {
  try {
    const { roomNumber, roomType, floor, status, priceOverride, description, images } = req.body;

    if (!roomNumber || !roomType || floor === undefined) {
      return res.status(400).json({ error: 'roomNumber, roomType and floor are required' });
    }

    // Verify the roomType exists (referential integrity)
    const typeExists = await RoomType.findById(roomType);
    if (!typeExists) {
      return res.status(400).json({ error: 'roomType does not exist' });
    }

    const room = await Room.create({
      roomNumber, roomType, floor, status, priceOverride, description, images,
    });
    const populated = await room.populate('roomType');
    return res.status(201).json({ room: populated });
  } catch (err) {
    next(err);
  }
}

// PUT /api/rooms/:id  (admin)
async function updateRoom(req, res, next) {
  try {
    const allowed = ['roomNumber', 'roomType', 'floor', 'status', 'priceOverride', 'description', 'images'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const room = await Room.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('roomType');

    if (!room) return res.status(404).json({ error: 'Room not found' });
    return res.json({ room });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/rooms/:id  (admin)
async function deleteRoom(req, res, next) {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    return res.json({ message: 'Room deleted', id: room._id });
  } catch (err) {
    next(err);
  }
}

module.exports = { listRooms, getRoom, createRoom, updateRoom, deleteRoom };