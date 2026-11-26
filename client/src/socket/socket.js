import { io } from 'socket.io-client';

// Same-origin WebSocket — Vite proxies /socket.io to backend in dev
let socket = null;

export function connectSocket() {
  if (socket?.connected) return socket;

  socket = io({
    transports: ['websocket'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    console.log('🔌 Socket connected:', socket.id);
    socket.emit('availability:subscribe');
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Socket disconnected:', reason);
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function onAvailabilityUpdated(handler) {
  const s = connectSocket();
  s.on('availability:updated', handler);
  return () => s.off('availability:updated', handler);
}