const Booking = require('../models/Booking');
const Room = require('../models/Room');
const { isRoomAvailable } = require('../utils/availability');
const { emitAvailabilityChanged } = require('../socket/socketHandler');

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function parseDates(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  if (isNaN(inDate) || isNaN(outDate)) return { error: 'Invalid date format. Use YYYY-MM-DD.' };
  if (outDate <= inDate) return { error: 'Check out date must be after check in date' };

  // Disallow past check-in
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (inDate < today) return { error: 'Check in date cannot be in the past' };

  return { inDate, outDate };
}

// POST /api/bookings  (guest/staff/admin)
async function createBooking(req, res, next) {
  try {
    const { roomId, checkInDate, checkOutDate, guests, notes } = req.body;

    if (!roomId || !checkInDate || !checkOutDate || !guests) {
      return res.status(400).json({ error: 'roomId, checkInDate, checkOutDate and guests are required' });
    }

    const parsed = parseDates(checkInDate, checkOutDate);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const room = await Room.findById(roomId).populate('roomType');
    if (!room) return res.status(404).json({ error: 'Room not found' });
    if (room.status !== 'available') {
      return res.status(409).json({ error: `Room is currently ${room.status}` });
    }
    if (guests > room.roomType.capacity) {
      return res.status(400).json({
        error: `Room capacity is ${room.roomType.capacity}, cannot fit ${guests} guests`,
      });
    }

    // *** THE CRITICAL CHECK ***
    const available = await isRoomAvailable(room._id, parsed.inDate, parsed.outDate);
    if (!available) {
      return res.status(409).json({ error: 'Room is not available for those dates' });
    }

    const nights = Math.round((parsed.outDate - parsed.inDate) / MS_PER_DAY);
    const pricePerNight = room.priceOverride ?? room.roomType.basePrice;
    const totalPrice = nights * pricePerNight;

    const booking = await Booking.create({
      user: req.user.id,
      room: room._id,
      checkInDate: parsed.inDate,
      checkOutDate: parsed.outDate,
      guests,
      totalPrice,
      notes,
    });

    const populated = await booking.populate([
      { path: 'room', populate: { path: 'roomType' } },
      { path: 'user', select: 'name email' },
    ]);

    emitAvailabilityChanged({
      roomId: room._id,
      roomNumber: room.roomNumber,
      event: 'booked',
      bookingId: booking._id,
      checkInDate: parsed.inDate.toISOString(),
      checkOutDate: parsed.outDate.toISOString(),
    });

    return res.status(201).json({ booking: populated });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings/me
async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .sort({ checkInDate: -1 });
    return res.json({ count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
}

// GET /api/bookings  (staff/admin)
async function listAllBookings(req, res, next) {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const bookings = await Booking.find(filter)
      .populate({ path: 'room', populate: { path: 'roomType' } })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    return res.json({ count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/bookings/:id  (owner or admin)
async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Ownership check: owner OR admin
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only cancel your own bookings' });
    }
    if (booking.status === 'checked_out') {
      return res.status(400).json({ error: 'Cannot cancel a completed booking' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    emitAvailabilityChanged({
      roomId: booking.room,
      event: 'cancelled',
      bookingId: booking._id,
      checkInDate: booking.checkInDate.toISOString(),
      checkOutDate: booking.checkOutDate.toISOString(),
    });

    return res.json({ message: 'Booking cancelled', booking });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bookings/:id/status  (staff/admin)
async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ['confirmed', 'checked_in', 'checked_out', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${allowed.join(', ')}` });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Simple state-transition guard: cannot check out before check in
    const transitions = {
      confirmed: ['checked_in', 'cancelled'],
      checked_in: ['checked_out'],
      checked_out: [],
      cancelled: [],
    };
    if (!transitions[booking.status].includes(status)) {
      return res.status(400).json({
        error: `Cannot transition from ${booking.status} to ${status}`,
      });
    }

    booking.status = status;
    await booking.save();

    emitAvailabilityChanged({
      roomId: booking.room,
      event: 'status_changed',
      bookingId: booking._id,
      status,
      checkInDate: booking.checkInDate.toISOString(),
      checkOutDate: booking.checkOutDate.toISOString(),
    });

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking, myBookings, listAllBookings, cancelBooking, updateBookingStatus,
};