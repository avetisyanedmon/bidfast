import { useNavigate, useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { CheckCircle, Phone, Building, MessageSquare, ArrowRight, AlertCircle } from 'lucide-react';
import { api, type Order, type Offer } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

export function ContactReveal() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const { user } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [offer, setOffer] = useState<Offer | null>(location.state?.offer ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;
    const fetchData = async () => {
      try {
        const o = await api.get<Order>(`/orders/${orderId}`);
        setOrder(o);

        if (!offer && o.accepted_offer_id) {
          const fetchedOffer = await api.get<Offer>(`/offers/${o.accepted_offer_id}`);
          setOffer(fetchedOffer);
        }
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="size-10 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <AlertCircle className="size-12 text-red-400 mx-auto mb-4" />
          <p className="text-slate-700">{error}</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-[#1e3a8a] text-white rounded-xl text-sm">
            {t('common.back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="size-10 text-[#16a34a]" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('contactReveal.title')}</h1>
          <p className="text-lg text-slate-600">{t('contactReveal.subtitle')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 mb-6">
          <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('contactReveal.orderSummary')}</h2>
          {order && (
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: t('contactReveal.cargo'), value: order.cargo_type },
                { label: t('contactReveal.route'), value: `${order.origin_city} → ${order.destination_city}` },
                { label: t('contactReveal.pickup'), value: order.pickup_date },
                { label: t('contactReveal.agreedPrice'), value: offer ? `$${offer.price}` : '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <span className="text-xs text-slate-500 uppercase tracking-wide">{label}</span>
                  <p className="font-medium text-slate-900 mt-1">{value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {/* Carrier details */}
            <div className="bg-green-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-slate-900">{t('contactReveal.carrierDetails')}</h3>
                <span className="px-2 py-0.5 bg-green-100 text-[#16a34a] text-xs rounded-full">
                  {t('contactReveal.nowVisible')}
                </span>
              </div>
              {offer ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Building className="size-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{t('contactReveal.company')}</div>
                      <div className="text-sm font-medium text-slate-900">{offer.carrier_company || '—'}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building className="size-4 text-slate-400 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">{t('contactReveal.contactPerson')}</div>
                      <div className="text-sm font-medium text-slate-900">{offer.carrier_name || '—'}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No carrier information available.</p>
              )}
            </div>

            {/* Customer details */}
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold text-slate-900">{t('contactReveal.yourDetails')}</h3>
                <span className="px-2 py-0.5 bg-blue-100 text-[#1e3a8a] text-xs rounded-full">
                  {t('contactReveal.sharedWithCarrier')}
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Building className="size-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contactReveal.company')}</div>
                    <div className="text-sm font-medium text-slate-900">{user?.company || '—'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building className="size-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contactReveal.contactPerson')}</div>
                    <div className="text-sm font-medium text-slate-900">{user?.full_name || '—'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="size-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contactReveal.phone')}</div>
                    <div className="text-sm font-medium text-slate-900">{user?.phone || '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 mb-6">
          <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('contactReveal.nextStepsTitle')}</h2>
          <div className="space-y-4">
            {[
              { n: 1, title: t('contactReveal.step1Title'), desc: t('contactReveal.step1Desc') },
              { n: 2, title: t('contactReveal.step2Title'), desc: t('contactReveal.step2Desc') },
              { n: 3, title: t('contactReveal.step3Title'), desc: t('contactReveal.step3Desc') },
            ].map(({ n, title, desc }) => (
              <div key={n} className="flex items-start gap-4">
                <div className="w-8 h-8 bg-[#1e3a8a] text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">
                  {n}
                </div>
                <div>
                  <h3 className="font-medium text-slate-900">{title}</h3>
                  <p className="text-sm text-slate-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => navigate(`/chat/${orderId}`)}
            className="flex-1 py-3 border-2 border-[#1e3a8a] text-[#1e3a8a] rounded-xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
          >
            <MessageSquare className="size-5" />
            {t('contactReveal.openChat')}
          </button>
          <button
            onClick={() => navigate('/customer/dashboard')}
            className="flex-1 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all flex items-center justify-center gap-2"
          >
            {t('contactReveal.goToDashboard')}
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
