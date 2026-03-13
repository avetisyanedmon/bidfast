import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, Package, MessageSquare, TrendingUp, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { api, type ApiNotification } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { useNotifications } from '../../contexts/NotificationContext';

type FilterType = 'all' | string;

const iconMap: Record<string, { icon: React.ElementType; bg: string; color: string }> = {
  new_offer: { icon: Package, bg: 'bg-blue-100', color: 'text-[#1e3a8a]' },
  offer_accepted: { icon: CheckCircle, bg: 'bg-green-100', color: 'text-[#16a34a]' },
  offer_rejected: { icon: XCircle, bg: 'bg-red-50', color: 'text-red-500' },
  message: { icon: MessageSquare, bg: 'bg-purple-100', color: 'text-purple-600' },
  status: { icon: TrendingUp, bg: 'bg-green-100', color: 'text-[#16a34a]' },
};

const defaultIcon = { icon: Bell, bg: 'bg-slate-100', color: 'text-slate-600' };

function getIcon(type: string) {
  return iconMap[type] ?? defaultIcon;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  return `${Math.floor(hrs / 24)} day${Math.floor(hrs / 24) > 1 ? 's' : ''} ago`;
}

export function Notifications() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { resetUnread, decrementUnread } = useNotifications();
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const boundRef = useRef(false);

  const load = () =>
    api.get<ApiNotification[]>('/notifications')
      .then((data) => {
        setNotifications(data);
        resetUnread();
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  // Listen for real-time incoming notifications
  useEffect(() => {
    if (boundRef.current) return;
    boundRef.current = true;
    const socket = getSocket();
    const onNew = (notification: ApiNotification) => {
      setNotifications((prev) => [notification, ...prev]);
    };
    socket.on('notification:new', onNew);
    return () => {
      socket.off('notification:new', onNew);
      boundRef.current = false;
    };
  }, []);

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) => {
        const target = prev.find((n) => n.id === id);
        if (target && !target.is_read) decrementUnread();
        return prev.map((n) => n.id === id ? { ...n, is_read: true } : n);
      });
    } catch { /* ignore */ }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      resetUnread();
    } catch { /* ignore */ }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const filtered = filter === 'all'
    ? notifications
    : notifications.filter((n) => n.type === filter);

  const filterOptions = [
    { id: 'all', label: t('notifications.filterAll') },
    { id: 'new_offer', label: t('notifications.filterOffers') },
    { id: 'message', label: t('notifications.filterMessages') },
    { id: 'status', label: t('notifications.filterStatus') },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6"
        >
          <ArrowLeft className="size-4" />
          {t('common.back')}
        </button>

        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Bell className="size-6 text-slate-700 flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{t('notifications.pageTitle')}</h1>
            {unreadCount > 0 && (
              <span className="flex-shrink-0 px-2.5 py-0.5 bg-red-100 text-red-600 text-sm font-semibold rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex-shrink-0 text-sm text-[#1e3a8a] hover:underline">
              {t('common.markAllRead')}
            </button>
          )}
        </div>

        <div className="mb-6 -mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto">
          <div className="flex items-center gap-2 bg-white rounded-xl p-2 border border-slate-200 shadow-sm w-max min-w-full sm:w-fit sm:min-w-0">
            {filterOptions.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  filter === id ? 'bg-[#1e3a8a] text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
            <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-slate-200 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <Bell className="size-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No notifications.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((notif) => {
              const { icon: Icon, bg, color } = getIcon(notif.type);

              const handleCardClick = async () => {
                if (!notif.is_read) await markRead(notif.id);
                if (!notif.entity_id) return;
                if (notif.type === 'message') navigate(`/chat/${notif.entity_id}`);
                else navigate(`/order/${notif.entity_id}`);
              };

              return (
                <div
                  key={notif.id}
                  onClick={handleCardClick}
                  className={`bg-white rounded-xl p-5 border shadow-sm transition-all cursor-pointer hover:shadow-md ${
                    notif.is_read ? 'border-slate-200' : 'border-[#1e3a8a]/20 shadow-blue-100'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${bg} flex-shrink-0`}>
                      <Icon className={`size-5 ${color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{notif.title}</h3>
                          {!notif.is_read && (
                            <span className="w-2 h-2 bg-[#1e3a8a] rounded-full flex-shrink-0" />
                          )}
                        </div>
                        <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0">
                          {timeAgo(notif.created_at)}
                        </span>
                      </div>
                      {notif.body && <p className="text-sm text-slate-600 mb-3">{notif.body}</p>}
                      <div className="flex items-center justify-between">
                        {!notif.is_read ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); markRead(notif.id); }}
                            className="text-sm text-[#1e3a8a] hover:underline"
                          >
                            {t('common.markAllRead').replace('all ', '')}
                          </button>
                        ) : (
                          <CheckCircle className="size-4 text-slate-300" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
