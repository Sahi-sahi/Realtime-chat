import { io } from 'socket.io-client';

const socket = io('http://localhost:9001', {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 10,
  transports: ['websocket', 'polling'],
});

socket.on('connect', () => console.log('✅ Connected:', socket.id));
socket.on('disconnect', (r) => console.log('❌ Disconnected:', r));
socket.on('connect_error', (e) => console.error('⚠️ Error:', e.message));

export default socket;
