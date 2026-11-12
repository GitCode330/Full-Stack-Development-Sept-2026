const Booking = require('../models/Booking');

const BLOCKING_STATUSES = ['confirmed', 'checked_in'];

async function isRoomAvailable(roomId, checkIn, checkOut, excludeBookingId = null) {
  const query = {
    room: roomId,
    status: { $in: BLOCKING_STATUSES },
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  };
  if (excludeBookingId) query._id = { $ne: excludeBookingId };

  const conflict = await Booking.findOne(query).lean();
  return !conflict;
}

async function findBookedRoomIds(checkIn, checkOut) {
  return Booking.distinct('room', {
    status: { $in: BLOCKING_STATUSES },
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  });
}

module.exports = { isRoomAvailable, findBookedRoomIds, BLOCKING_STATUSES };