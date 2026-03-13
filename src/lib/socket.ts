import { io, type Socket } from 'socket.io-client';
import { getToken } from './api';

// Strip /api suffix to get the base server URL
const SOCKET_URL = (import.meta.env.VITE_API_URL as string | undefined)
  ?.replace(/\/api\/?$/, '') ?? 'http://localhost:4000';

let socket: Socket | null = null;

/**
 * Returns a connected Socket.io singleton authenticated with the stored JWT.
 * Creates a new connection if one doesn't already exist.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: { token: getToken() },
      autoConnect: true,
      reconnectionAttempts: 5,
    });
  }
  return socket;
}

/**
 * Tear down the socket connection entirely (call on sign-out).
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
