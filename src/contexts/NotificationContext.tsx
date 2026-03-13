import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { api, type ApiNotification } from '../lib/api';
import { getSocket } from '../lib/socket';
import { useAuth } from './AuthContext';

interface NotificationContextValue {
  unreadCount: number;
  addNotification: (n: ApiNotification) => void;
  decrementUnread: (by?: number) => void;
  resetUnread: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const boundRef = useRef(false);

  // Fetch initial unread count when authenticated
  useEffect(() => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    api.get<ApiNotification[]>('/notifications')
      .then((notifications) => {
        setUnreadCount(notifications.filter((n) => !n.is_read).length);
      })
      .catch(() => {/* silent */});
  }, [token]);

  // Subscribe to real-time notifications via socket
  useEffect(() => {
    if (!token || boundRef.current) return;

    const socket = getSocket();
    boundRef.current = true;

    const onNew = (_notification: ApiNotification) => {
      setUnreadCount((c) => c + 1);
    };

    socket.on('notification:new', onNew);

    return () => {
      socket.off('notification:new', onNew);
      boundRef.current = false;
    };
  }, [token]);

  const addNotification = (_n: ApiNotification) => {
    setUnreadCount((c) => c + 1);
  };

  const decrementUnread = (by = 1) => {
    setUnreadCount((c) => Math.max(0, c - by));
  };

  const resetUnread = () => setUnreadCount(0);

  return (
    <NotificationContext.Provider value={{ unreadCount, addNotification, decrementUnread, resetUnread }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
