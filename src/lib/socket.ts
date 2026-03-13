import { io, type Socket } from 'socket.io-client';
import { getToken } from './api';

// VITE_SOCKET_URL must be the bare server origin — no /api, no trailing slash
// e.g. https://bidfast-backoffice.onrender.com
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:4000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: { token: getToken() },
      // Start with polling (works through all proxies/CDNs),
      // then upgrade to WebSocket once the connection is confirmed.
      transports: ['polling', 'websocket'],
      upgrade: true,
      // Reconnection settings for production reliability
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    socket.on('connect_error', (err) => {
      console.warn('[socket] connect error:', err.message);
    });
  }
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
