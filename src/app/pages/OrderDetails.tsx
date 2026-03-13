import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Calendar, Package, Lock, X, CheckCircle, AlertCircle, Phone, Building, MessageCircle } from 'lucide-react';
import { api, type Order } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

export function OrderDetails() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { orderId: id } = useParams<{ orderId: string }>();
  const { role } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [price, setPrice] = useState('');
  const [delivery, setDelivery] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get<Order>(`/orders/${id}`)
      .then(setOrder)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.post('/offers', {
        orderId: id,
        price: Number(price),
        estimatedDays: Number(delivery),
        note: message || undefined,
      });
      setShowModal(false);
      navigate(role === 'customer' ? `/customer/offers/${id}` : '/carrier/marketplace');
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <span className="size-10 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="size-12 text-red-400 mx-auto mb-4" />
          <p className="text-slate-700">{error || 'Order not found'}</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-[#1e3a8a] text-white rounded-xl text-sm">
            {t('common.back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6"
        >
          <ArrowLeft className="size-4" />
          {t('common.back')}
        </button>

        <h1 className="text-3xl font-bold text-slate-900 mb-2">{order.cargo_type}</h1>
        <p className="text-slate-600 mb-8">{t('orderDetails.sectionTitle')}</p>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('orderDetails.description')}</h2>
              <p className="text-slate-600">{order.description || '—'}</p>
              <div className="grid grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 uppercase tracking-wide">{t('orderDetails.cargoType')}</span>
                  <p className="mt-1 font-medium text-slate-900">{order.cargo_type}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500 uppercase tracking-wide">{t('orderDetails.weight')}</span>
                  <p className="mt-1 font-medium text-slate-900">{order.weight} kg</p>
                </div>
                {order.volume && (
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wide">Volume</span>
                    <p className="mt-1 font-medium text-slate-900">{order.volume} m³</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-lg text-slate-900 mb-6">{t('orderDetails.routeTiming')}</h2>
              <div className="flex items-stretch gap-4">
                <div className="flex-1 bg-blue-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="size-5 text-[#1e3a8a]" />
                    <span className="text-xs font-semibold text-[#1e3a8a] uppercase tracking-wide">{t('orderDetails.pickup')}</span>
                  </div>
                  <p className="font-semibold text-slate-900">{order.origin_city}</p>
                  <div className="flex items-center gap-1 mt-2 text-sm text-slate-600">
                    <Calendar className="size-4" />
                    <span>{order.pickup_date}</span>
                  </div>
                </div>
                <div className="flex items-center text-slate-400 font-bold text-xl">→</div>
                <div className="flex-1 bg-green-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="size-5 text-[#16a34a]" />
                    <span className="text-xs font-semibold text-[#16a34a] uppercase tracking-wide">{t('orderDetails.delivery')}</span>
                  </div>
                  <p className="font-semibold text-slate-900">{order.destination_city}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* ── Accepted carrier: reveal customer contact ──────────────── */}
            {role === 'carrier' && order.customer_phone && (
              <div className="bg-green-50 rounded-xl p-6 border-2 border-green-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="size-5 text-[#16a34a]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{t('orderDetails.contactRevealedTitle', 'Customer Contact')}</h3>
                    <span className="text-xs text-[#16a34a] font-medium">{t('orderDetails.offerAccepted', 'Offer accepted')}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Building className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">{t('contactReveal.company')}</div>
                      <div className="text-sm font-medium text-slate-900">{order.customer_company || '—'}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">{t('contactReveal.contactPerson')}</div>
                      <div className="text-sm font-medium text-slate-900">{order.customer_name || '—'}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="size-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">{t('contactReveal.phone')}</div>
                      <a
                        href={`tel:${order.customer_phone}`}
                        className="text-sm font-medium text-[#1e3a8a] hover:underline"
                      >
                        {order.customer_phone}
                      </a>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/chat/${order.id}`)}
                  className="mt-4 w-full py-2.5 bg-[#16a34a] text-white rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2 text-sm"
                >
                  <MessageCircle className="size-4" />
                  {t('contactReveal.openChat', 'Open Chat')}
                </button>
              </div>
            )}

            {/* ── Non-accepted carrier: contact still protected ─────────── */}
            {role === 'carrier' && !order.customer_phone && (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-slate-100 rounded-lg"><Lock className="size-5 text-slate-600" /></div>
                  <h3 className="font-semibold text-slate-900">{t('orderDetails.contactProtectedTitle')}</h3>
                </div>
                <p className="text-sm text-slate-600">{t('orderDetails.contactProtectedDesc')}</p>
              </div>
            )}

            {/* ── Customer: order status + chat when in progress ────────── */}
            {role === 'customer' && (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-4">{t('orderDetails.orderStatus', 'Order Status')}</h3>
                <div className="mb-4">
                  {order.status === 'open' && (order.offer_count ?? 0) === 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-[#1e3a8a] text-sm font-medium rounded-full">
                      <Package className="size-3.5" />
                      {t('order.statusNew', 'Open — awaiting offers')}
                    </span>
                  )}
                  {order.status === 'open' && (order.offer_count ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-[#f59e0b] text-sm font-medium rounded-full">
                      <Package className="size-3.5" />
                      {t('order.statusReceiving', 'Receiving offers')}
                    </span>
                  )}
                  {order.status === 'in_progress' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 text-purple-600 text-sm font-medium rounded-full">
                      <CheckCircle className="size-3.5" />
                      {t('order.statusInProgress', 'Carrier accepted')}
                    </span>
                  )}
                  {order.status === 'completed' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 text-sm font-medium rounded-full">
                      <CheckCircle className="size-3.5" />
                      {t('order.statusCompleted', 'Completed')}
                    </span>
                  )}
                  {order.status === 'cancelled' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-600 text-sm font-medium rounded-full">
                      {t('order.statusCancelled', 'Cancelled')}
                    </span>
                  )}
                </div>
                {order.status === 'in_progress' && (
                  <button
                    onClick={() => navigate(`/chat/${order.id}`)}
                    className="w-full py-2.5 bg-[#16a34a] text-white rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2 text-sm"
                  >
                    <MessageCircle className="size-4" />
                    {t('contactReveal.openChat', 'Open Chat')}
                  </button>
                )}
              </div>
            )}

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600">{t('orderDetails.customerBudget')}</span>
                <span className="font-bold text-[#16a34a] text-lg">
                  {order.budget ? `$${order.budget}` : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm text-slate-600">
                  {t('orderDetails.offersSubmitted', { count: order.offer_count ?? 0 })}
                </span>
                <div className="flex items-center gap-1">
                  <Package className="size-4 text-[#f59e0b]" />
                  <span className="font-semibold text-slate-900">{order.offer_count ?? 0}</span>
                </div>
              </div>

              {role === 'carrier' && order.status === 'open' && (
                <button
                  onClick={() => setShowModal(true)}
                  className="w-full py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all font-medium"
                >
                  {t('orderDetails.submitOfferButton')}
                </button>
              )}

              {role === 'customer' && (
                <button
                  onClick={() => navigate(`/customer/offers/${order.id}`)}
                  className="w-full py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all font-medium"
                >
                  {t('customerDashboard.viewOffers')}
                </button>
              )}

              <div className="mt-4 space-y-2">
                {([t('orderDetails.benefit1'), t('orderDetails.benefit2'), t('orderDetails.benefit3')] as string[]).map((b) => (
                  <div key={b} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle className="size-4 text-[#16a34a] flex-shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">{t('orderDetails.modalTitle')}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitOffer} className="space-y-4">
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('orderDetails.yourPrice')}</label>
                <input
                  type="number" value={price} onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder={t('orderDetails.pricePlaceholder')} required min={1}
                />
                {order.budget && (
                  <p className="text-xs text-slate-500 mt-1">
                    {t('orderDetails.budgetNote', { budget: `$${order.budget}` })}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('orderDetails.estimatedDelivery')}</label>
                <input
                  type="number" value={delivery} onChange={(e) => setDelivery(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder="e.g. 3" required min={1}
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('orderDetails.messageLabel')}</label>
                <textarea
                  value={message} onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] min-h-[100px]"
                  placeholder={t('orderDetails.messagePlaceholder')}
                />
              </div>
              {submitError && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="size-4 flex-shrink-0" /> {submitError}
                </p>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">
                  {t('common.cancel')}
                </button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all disabled:opacity-60">
                  {submitting ? '…' : t('orderDetails.submitOffer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
