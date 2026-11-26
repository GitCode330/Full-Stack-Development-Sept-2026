const statusEl = document.getElementById('status');
const eventsEl = document.getElementById('events');
const socket = io();

socket.on('connect', () => {
  statusEl.textContent = `Connected (socket id: ${socket.id})`;
  statusEl.className = 'status connected';
  socket.emit('availability:subscribe');
});

socket.on('disconnect', () => {
  statusEl.textContent = 'Disconnected';
  statusEl.className = 'status disconnected';
});

socket.on('availability:updated', (data) => {
  const div = document.createElement('div');
  div.className = `event event-${data.event}`;
  div.innerHTML = `
    <span class="time">${new Date(data.emittedAt).toLocaleTimeString()}</span>
    <strong>${data.event.toUpperCase()}</strong> —
    room ${data.roomNumber || data.roomId} —
    ${new Date(data.checkInDate).toLocaleDateString()} → ${new Date(data.checkOutDate).toLocaleDateString()}
  `;
  eventsEl.prepend(div);
});