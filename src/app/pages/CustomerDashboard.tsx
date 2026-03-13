import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Truck, Package, Bell, User, Plus, MapPin, Calendar,
  MessageSquare, TrendingUp, CheckCircle2, CircleDot, AlertCircle,
} from 'lucide-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { AppLogo } from '../components/AppLogo';
import { api, type Order } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

function getDisplayStatus(order: Order): string {
  if (order.status === 'open') return (order.offer_count ?? 0) > 0 ? 'receiving_offers' : 'new';
  return order.status;
}

const STATUS_STYLES: Record<string, { text: string; class: string }> = {
  new: { text: 'statusNew', class: 'bg-blue-100 text-[#1e3a8a]' },
  receiving_offers: { text: 'statusReceiving', class: 'bg-amber-100 text-[#f59e0b]' },
  in_progress: { text: 'statusInProgress', class: 'bg-purple-100 text-purple-600' },
  completed: { text: 'statusCompleted', class: 'bg-slate-100 text-slate-600' },
  cancelled: { text: 'statusCancelled', class: 'bg-red-100 text-red-600' },
};

export function CustomerDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    api.get<Order[]>('/orders')
      .then(setOrders)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const activeOrders = orders.filter((o) => o.status === 'open' || o.status === 'in_progress').length;
  const offersReceived = orders.reduce((sum, o) => sum + (o.offer_count ?? 0), 0);
  const accepted = orders.filter((o) => o.status === 'in_progress').length;
  const completed = orders.filter((o) => o.status === 'completed').length;

  const stats = [
    { label: t('customerDashboard.statActiveOrders'), value: activeOrders, icon: CircleDot, color: 'bg-blue-100 text-[#1e3a8a]' },
    { label: t('customerDashboard.statOffersReceived'), value: offersReceived, icon: MessageSquare, color: 'bg-amber-100 text-[#f59e0b]' },
    { label: t('customerDashboard.statAccepted'), value: accepted, icon: CheckCircle2, color: 'bg-green-100 text-[#16a34a]' },
    { label: t('customerDashboard.statCompleted'), value: completed, icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
  ];

  const filtered = statusFilter === 'all'
    ? orders
    : orders.filter((o) => getDisplayStatus(o) === statusFilter);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-4 sm:gap-8 min-w-0">
              <AppLogo size="sm" />
              <nav className="hidden sm:flex items-center gap-6">
                <button className="text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 whitespace-nowrap text-sm">{t('common.dashboard')}</button>
                <button onClick={() => navigate('/customer/create-order')} className="px-4 py-1.5 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors whitespace-nowrap text-sm font-medium">
                  {t('customerDashboard.createOrder')}
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
              <LanguageSwitcher />
              <button onClick={() => navigate('/notifications')} className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <Bell className="size-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
              <button onClick={() => navigate('/profile/customer')} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <User className="size-5 text-slate-600" />
              </button>
            </div>
          </div>
          {/* Mobile nav row */}
          <nav className="sm:hidden flex items-center gap-4 mt-2 pb-1 border-t border-slate-100 pt-2">
            <button className="text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-0.5 text-sm font-medium">{t('common.dashboard')}</button>
            <button onClick={() => navigate('/customer/create-order')} className="px-3 py-1 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm font-medium">
              {t('customerDashboard.createOrder')}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('customerDashboard.welcome', { company: user?.company })}</h1>
          <p className="text-slate-600">{t('customerDashboard.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}><stat.icon className="size-6" /></div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">{loading ? '—' : stat.value}</div>
              <div className="text-sm text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-[#1e3a8a] to-blue-600 rounded-xl p-6 sm:p-8 mb-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">{t('customerDashboard.ctaTitle')}</h2>
              <p className="text-blue-100">{t('customerDashboard.ctaSubtitle')}</p>
            </div>
            <button
              onClick={() => navigate('/customer/create-order')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-[#1e3a8a] rounded-xl hover:bg-blue-50 transition-all shadow-lg sm:whitespace-nowrap sm:flex-shrink-0"
            >
              <Plus className="size-5" />
              {t('customerDashboard.ctaButton')}
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">{t('customerDashboard.ordersTitle')}</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">{t('customerDashboard.filterAll')}</option>
              <option value="new">{t('customerDashboard.filterNew')}</option>
              <option value="receiving_offers">{t('customerDashboard.filterReceiving')}</option>
              <option value="in_progress">{t('customerDashboard.filterAccepted')}</option>
            </select>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
              <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse">
                  <div className="h-5 bg-slate-200 rounded w-1/3 mb-3" />
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
              <Package className="size-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">{t('customerDashboard.noOrders', 'No orders yet.')}</p>
              <button
                onClick={() => navigate('/customer/create-order')}
                className="mt-4 px-6 py-2 bg-[#1e3a8a] text-white rounded-xl text-sm hover:bg-[#1e40af] transition-colors"
              >
                {t('customerDashboard.ctaButton')}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((order) => {
                const displayStatus = getDisplayStatus(order);
                const badge = STATUS_STYLES[displayStatus] ?? STATUS_STYLES.new;
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
                    onClick={() => navigate(`/order/${order.id}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-slate-900">{order.cargo_type}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs ${badge.class}`}>
                            {t(`order.${badge.text}`, badge.text)}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="flex items-start gap-2">
                            <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="text-xs text-slate-500">{t('order.route')}</div>
                              <div className="text-sm text-slate-900">{order.origin_city} → {order.destination_city}</div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Calendar className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="text-xs text-slate-500">{t('order.pickupDate')}</div>
                              <div className="text-sm text-slate-900">{order.pickup_date}</div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Package className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="text-xs text-slate-500">{t('order.weight')}</div>
                              <div className="text-sm text-slate-900">{order.weight} kg</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-sm">
                        <MessageSquare className="size-4 text-[#f59e0b]" />
                        <span className="text-slate-600">
                          <span className="font-semibold text-slate-900">{order.offer_count ?? 0}</span>{' '}
                          {t('customerDashboard.offersReceived', { count: '' }).replace('{{count}} ', '')}
                        </span>
                      </div>
                      {displayStatus === 'receiving_offers' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/customer/offers/${order.id}`); }}
                          className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm"
                        >
                          {t('customerDashboard.viewOffers')}
                        </button>
                      )}
                      {order.status === 'in_progress' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/chat/${order.id}`); }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          {t('customerDashboard.viewDetails')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
