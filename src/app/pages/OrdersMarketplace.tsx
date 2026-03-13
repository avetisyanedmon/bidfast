import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Search, MapPin, Calendar, Package, DollarSign, Lock, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { AppLogo } from '../components/AppLogo';
import { api, type Order } from '../../lib/api';

export function OrdersMarketplace() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');

  useEffect(() => {
    api.get<Order[]>('/orders')
      .then(setOrders)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      o.cargo_type.toLowerCase().includes(q) ||
      o.origin_city.toLowerCase().includes(q) ||
      o.destination_city.toLowerCase().includes(q);
    const matchesOrigin = !originFilter || o.origin_city.toLowerCase().includes(originFilter.toLowerCase());
    const matchesDest = !destFilter || o.destination_city.toLowerCase().includes(destFilter.toLowerCase());
    return matchesSearch && matchesOrigin && matchesDest;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <AppLogo size="sm" />
          <button
            onClick={() => navigate('/carrier/dashboard')}
            className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            ← {t('common.dashboard')}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">{t('marketplace.pageTitle')}</h1>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
                placeholder={t('marketplace.searchPlaceholder')}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm flex-shrink-0"
            >
              <SlidersHorizontal className="size-4" />
              <span className="hidden sm:inline">{t('marketplace.filtersTitle')}</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">{t('marketplace.filtersTitle')}</h3>
              <button
                className="text-sm text-[#1e3a8a] hover:underline"
                onClick={() => { setOriginFilter(''); setDestFilter(''); }}
              >
                {t('common.clearAll')}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">{t('marketplace.filterOrigin')}</label>
                <input
                  value={originFilter}
                  onChange={(e) => setOriginFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
                  placeholder={t('marketplace.enterCity')}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">{t('marketplace.filterDestination')}</label>
                <input
                  value={destFilter}
                  onChange={(e) => setDestFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
                  placeholder={t('marketplace.enterCity')}
                />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
            <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <p className="text-sm text-slate-600 mb-4">
          {t('marketplace.showing')}{' '}
          <span className="font-semibold text-slate-900">{loading ? '…' : filtered.length}</span>{' '}
          {t('marketplace.availableOrders')}
        </p>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-1/4 mb-4" />
                <div className="grid grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((j) => <div key={j} className="h-10 bg-slate-100 rounded" />)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => (
              <div key={order.id} className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg text-slate-900 mb-3">{order.cargo_type}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-xs text-slate-500">{t('order.pickup')}</div>
                          <div className="text-sm text-slate-900">{order.origin_city}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-xs text-slate-500">{t('orderDetails.delivery')}</div>
                          <div className="text-sm text-slate-900">{order.destination_city}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-xs text-slate-500">{t('order.pickupDate')}</div>
                          <div className="text-sm text-slate-900">
                            {new Date(order.pickup_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </div>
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
                    <div className="flex flex-wrap items-center gap-4">
                      {order.budget && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="size-4 text-[#16a34a]" />
                          <span className="text-sm font-medium text-[#16a34a]">${order.budget}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-500">
                        <Lock className="size-4 flex-shrink-0" />
                        <span className="text-sm">{t('marketplace.contactHidden')}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/order/${order.id}`)}
                    className="w-full sm:w-auto sm:flex-shrink-0 px-4 py-2.5 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors text-sm text-center"
                  >
                    {t('marketplace.viewAndSubmit')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
