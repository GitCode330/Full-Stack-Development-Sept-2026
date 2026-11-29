/**
 * Socket.io handler.
 * Clients subscribe to the "availability" channel to receive room updates.
 * Controllers call emitAvailabilityChanged(...) to broadcast.
 */
let io = null;

function initSocket(server) {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Client asks to be subscribed to availability broadcasts
    socket.on('availability:subscribe', () => {
      socket.join('availability');
      console.log(`   ${socket.id} joined "availability"`);
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
}

/**
 * Broadcast a room-availability change to all subscribed clients.
 * Called from controllers after booking create/cancel/status-change.
 *
 * @param {Object} payload
 * @param {string} payload.roomId
 * @param {string} payload.roomNumber  - convenience for display
 * @param {string} payload.event       - 'booked' | 'cancelled' | 'status_changed'
 * @param {string} payload.checkInDate - ISO string
 * @param {string} payload.checkOutDate - ISO string
 * @param {string} [payload.bookingId]
 */
function emitAvailabilityChanged(payload) {
  if (!io) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn('⚠️ Socket.io not initialised; skipping emit');
    }
    return;
  }
  io.to('availability').emit('availability:updated', {
    ...payload,
    emittedAt: new Date().toISOString(),
  });
}

module.exports = { initSocket, emitAvailabilityChanged };