import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Send, MapPin, Calendar, Package, AlertCircle, Wifi, WifiOff, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { api, type Message, type Order } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { getSocket } from '../../lib/socket';

export function Chat() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { orderId } = useParams<{ orderId: string }>();
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Append a new message, deduplicating by id
  const appendMessage = useCallback((msg: Message) => {
    setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]);
  }, []);

  useEffect(() => {
    if (!orderId) return;

    // 1. Load initial history + order details via REST
    Promise.all([
      api.get<Message[]>(`/messages?orderId=${orderId}`),
      api.get<Order>(`/orders/${orderId}`),
    ])
      .then(([msgs, ord]) => {
        setMessages(msgs);
        setOrder(ord);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));

    // 2. Connect socket and join the room
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      socket.emit('room:join', orderId);
    };
    const onDisconnect = () => setConnected(false);
    const onMessage = (msg: Message) => appendMessage(msg);
    const onError = (err: Error) => setError(err.message);

    if (socket.connected) {
      onConnect();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('message:new', onMessage);
    socket.on('connect_error', onError);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('message:new', onMessage);
      socket.off('connect_error', onError);
    };
  }, [orderId, appendMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !orderId) return;
    setSending(true);
    const content = input.trim();
    setInput('');

    const socket = getSocket();
    socket.emit(
      'message:send',
      { orderId, content },
      (ack: { ok?: boolean; error?: string }) => {
        setSending(false);
        if (ack?.error) {
          setError(ack.error);
          setInput(content); // restore on failure
        }
      },
    );
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  const OrderInfoPanel = () => order ? (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
      <h3 className="font-semibold text-slate-900 mb-4">{t('chat.orderDetails')}</h3>
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <Package className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-500">{t('chat.cargo')}</div>
            <div className="text-sm text-slate-900">{order.cargo_type}</div>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-500">{t('chat.route')}</div>
            <div className="text-sm text-slate-900">{order.origin_city} → {order.destination_city}</div>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Calendar className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs text-slate-500">{t('chat.pickupDate')}</div>
            <div className="text-sm text-slate-900">{formatDate(order.pickup_date)}</div>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0">
            <ArrowLeft className="size-5 text-slate-600" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-slate-900 truncate text-sm sm:text-base">
              {order ? `${order.cargo_type} — ${order.origin_city} → ${order.destination_city}` : '…'}
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-xs sm:text-sm text-slate-500">Order #{orderId?.slice(0, 8)}</p>
              <span className="text-slate-300">·</span>
              {connected ? (
                <span className="flex items-center gap-1 text-xs text-green-600">
                  <Wifi className="size-3" /> Live
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <WifiOff className="size-3" /> Reconnecting…
                </span>
              )}
            </div>
          </div>
          {/* Mobile info toggle */}
          {order && (
            <button
              onClick={() => setShowInfo((v) => !v)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
            >
              {showInfo ? <ChevronUp className="size-5 text-slate-600" /> : <Info className="size-5 text-slate-600" />}
            </button>
          )}
        </div>

        {/* Mobile collapsible order info */}
        {order && showInfo && (
          <div className="lg:hidden max-w-6xl mx-auto px-0 pt-3 pb-1">
            <OrderInfoPanel />
          </div>
        )}
      </header>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-4 sm:py-6 flex gap-6">
        <div className="flex-1 flex flex-col min-w-0">
          {error && (
            <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-xl mb-4">
              <AlertCircle className="size-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0 max-h-[calc(100vh-220px)] sm:max-h-[calc(100vh-260px)]">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <span className="size-8 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm">
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] sm:max-w-md px-4 py-3 rounded-2xl text-sm ${
                        isMe
                          ? 'bg-[#1e3a8a] text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                      }`}
                    >
                      {!isMe && msg.sender_name && (
                        <p className="text-xs font-medium mb-1 opacity-70">{msg.sender_name}</p>
                      )}
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                        {formatTime(msg.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="flex gap-2 sm:gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
              placeholder={t('chat.typeMessage')}
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="p-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-colors disabled:opacity-50 flex-shrink-0"
            >
              <Send className="size-5" />
            </button>
          </form>
        </div>

        {/* Desktop sidebar */}
        {order && (
          <div className="hidden lg:block w-72 flex-shrink-0 space-y-4">
            <OrderInfoPanel />
          </div>
        )}
      </div>
    </div>
  );
}
