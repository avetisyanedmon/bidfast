import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Truck, Bell, User, MapPin, Calendar, Package, Search,
  TrendingUp, MessageSquare, CheckCircle2, DollarSign, AlertCircle,
  MessageCircle, Clock, ChevronRight,
} from 'lucide-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { AppLogo } from '../components/AppLogo';
import { api, type Order, type Offer } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

export function CarrierDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<Order[]>('/orders'),
      api.get<Offer[]>('/offers/mine'),
    ])
      .then(([fetchedOrders, fetchedOffers]) => {
        setOrders(fetchedOrders);
        setMyOffers(fetchedOffers);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const submittedCount = myOffers.filter((o) => o.status === 'pending').length;
  const acceptedCount  = myOffers.filter((o) => o.status === 'accepted').length;
  const completedCount = myOffers.filter((o) => o.order_status === 'completed').length;

  const stats = [
    { label: t('carrierDashboard.statAvailable'), value: loading ? '—' : orders.length, icon: Package, color: 'bg-blue-100 text-[#1e3a8a]' },
    { label: t('carrierDashboard.statSubmitted'), value: loading ? '—' : submittedCount,  icon: MessageSquare, color: 'bg-amber-100 text-[#f59e0b]' },
    { label: t('carrierDashboard.statAccepted'),  value: loading ? '—' : acceptedCount,   icon: CheckCircle2, color: 'bg-green-100 text-[#16a34a]' },
    { label: t('carrierDashboard.statCompleted'), value: loading ? '—' : completedCount,  icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
  ];

  const filtered = orders.filter((o) =>
    !search ||
    o.cargo_type.toLowerCase().includes(search.toLowerCase()) ||
    o.origin_city.toLowerCase().includes(search.toLowerCase()) ||
    o.destination_city.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-4 sm:gap-8 min-w-0">
              <AppLogo size="sm" />
              <nav className="hidden sm:flex items-center gap-6">
                <button className="text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-1 whitespace-nowrap text-sm">{t('common.dashboard')}</button>
                <button onClick={() => navigate('/carrier/marketplace')} className="text-slate-600 hover:text-slate-900 whitespace-nowrap text-sm">
                  {t('carrierDashboard.browseOrders')}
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
              <button onClick={() => navigate('/profile/carrier')} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <User className="size-5 text-slate-600" />
              </button>
            </div>
          </div>
          {/* Mobile nav row */}
          <nav className="sm:hidden flex items-center gap-4 mt-2 pb-1 border-t border-slate-100 pt-2">
            <button className="text-[#1e3a8a] border-b-2 border-[#1e3a8a] pb-0.5 text-sm font-medium">{t('common.dashboard')}</button>
            <button onClick={() => navigate('/carrier/marketplace')} className="text-slate-600 hover:text-slate-900 text-sm">
              {t('carrierDashboard.browseOrders')}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('carrierDashboard.welcome', { company: user?.company })}</h1>
          <p className="text-slate-600">{t('carrierDashboard.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}><stat.icon className="size-6" /></div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              placeholder={t('carrierDashboard.searchPlaceholder')}
            />
          </div>
          <button
            onClick={() => navigate('/carrier/marketplace')}
            className="px-6 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-colors"
          >
            {t('carrierDashboard.browseAll')}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
            <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* ── Active Jobs (accepted offers) ─────────────────────────────────── */}
        {!loading && acceptedCount > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-xl font-bold text-slate-900">{t('carrierDashboard.activeJobsTitle', 'Active Jobs')}</h2>
              <span className="px-2.5 py-0.5 bg-green-100 text-[#16a34a] text-xs font-semibold rounded-full">
                {acceptedCount}
              </span>
            </div>
            <div className="space-y-4">
              {myOffers.filter((o) => o.status === 'accepted').map((offer) => (
                <div
                  key={offer.id}
                  className="bg-white rounded-xl p-4 sm:p-6 border-2 border-green-200 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="font-semibold text-lg text-slate-900 truncate">{offer.cargo_type}</h3>
                        <span className="flex-shrink-0 px-2.5 py-0.5 bg-green-100 text-[#16a34a] text-xs font-semibold rounded-full flex items-center gap-1">
                          <CheckCircle2 className="size-3" />
                          {t('carrierDashboard.offerAccepted')}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('order.route')}</div>
                            <div className="text-sm text-slate-900">{offer.origin_city} → {offer.destination_city}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <DollarSign className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('carrierDashboard.yourPrice')}</div>
                            <div className="text-sm font-semibold text-[#16a34a]">${offer.price}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('carrierDashboard.estimatedDays')}</div>
                            <div className="text-sm text-slate-900">{offer.estimated_days} {t('offersComparison.days')}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-row sm:flex-col gap-2 sm:flex-shrink-0">
                      <button
                        onClick={() => navigate(`/chat/${offer.order_id}`)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-[#16a34a] text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        <MessageCircle className="size-4" />
                        {t('carrierDashboard.chat')}
                      </button>
                      <button
                        onClick={() => navigate(`/order/${offer.order_id}`)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm"
                      >
                        <ChevronRight className="size-4" />
                        {t('carrierDashboard.viewOrder')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Submitted / Pending Offers ────────────────────────────────────── */}
        {!loading && submittedCount > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-xl font-bold text-slate-900">{t('carrierDashboard.pendingOffersTitle', 'Submitted Offers')}</h2>
              <span className="px-2.5 py-0.5 bg-amber-100 text-[#f59e0b] text-xs font-semibold rounded-full">
                {submittedCount}
              </span>
            </div>
            <div className="space-y-4">
              {myOffers.filter((o) => o.status === 'pending').map((offer) => (
                <div
                  key={offer.id}
                  className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/order/${offer.order_id}`)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <h3 className="font-semibold text-lg text-slate-900">{offer.cargo_type}</h3>
                        <span className="px-2.5 py-0.5 bg-amber-100 text-[#f59e0b] text-xs font-semibold rounded-full flex items-center gap-1">
                          <Clock className="size-3" />
                          {t('carrierDashboard.offerPending')}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('order.route')}</div>
                            <div className="text-sm text-slate-900">{offer.origin_city} → {offer.destination_city}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <DollarSign className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('carrierDashboard.yourPrice')}</div>
                            <div className="text-sm font-semibold text-slate-900">${offer.price}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('carrierDashboard.estimatedDays')}</div>
                            <div className="text-sm text-slate-900">{offer.estimated_days} {t('offersComparison.days')}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="size-5 text-slate-400 mt-1 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Marketplace: Available Orders ─────────────────────────────────── */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-6">{t('carrierDashboard.recommendedTitle')}</h2>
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
              <p className="text-slate-500">{t('carrierDashboard.noOrders')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-slate-900 mb-1">{order.cargo_type}</h3>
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
                          <DollarSign className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <div className="text-xs text-slate-500">{t('order.budget')}</div>
                            <div className="text-sm text-slate-900">
                              {order.budget ? `$${order.budget}` : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/order/${order.id}`)}
                      className="w-full sm:w-auto sm:flex-shrink-0 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm"
                    >
                      {t('carrierDashboard.submitOffer')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
