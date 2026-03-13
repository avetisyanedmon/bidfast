import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { ArrowLeft, Star, CheckCircle, Truck, AlertCircle } from 'lucide-react';
import { api, type Offer } from '../../lib/api';

export function OffersComparison() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { orderId } = useParams<{ orderId: string }>();

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState('');

  useEffect(() => {
    if (!orderId) return;
    api.get<Offer[]>(`/offers?orderId=${orderId}`)
      .then(setOffers)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const prices = offers.map((o) => o.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  const handleAccept = async () => {
    if (!selected || !orderId) return;
    setAccepting(true);
    setAcceptError('');
    try {
      await api.patch(`/offers/${selected}/accept`, {});
      const acceptedOffer = offers.find((o) => o.id === selected)!;
      navigate(`/customer/contact-reveal/${orderId}`, { state: { offer: acceptedOffer } });
    } catch (e) {
      setAcceptError((e as Error).message);
    } finally {
      setAccepting(false);
    }
  };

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

        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('offersComparison.pageTitle')}</h1>

        {!loading && offers.length > 0 && (
          <div className="bg-gradient-to-r from-[#1e3a8a] to-blue-600 rounded-xl p-6 text-white mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold mb-1">
                  {t('offersComparison.receivedOffers', { count: offers.length })}
                </h2>
                <p className="text-blue-100">{t('offersComparison.compareSubtitle')}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-200">{t('offersComparison.priceRange')}</div>
                <div className="text-lg font-bold">${minPrice} – ${maxPrice}</div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
            <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-1/3 mb-3" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <Truck className="size-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No offers received yet.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`bg-white rounded-xl p-6 border-2 shadow-sm transition-all cursor-pointer ${
                    selected === offer.id ? 'border-[#1e3a8a]' : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => setSelected(offer.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                        <Truck className="size-6 text-slate-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-slate-900">{offer.carrier_name}</h3>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                          {offer.carrier_company && <span>{offer.carrier_company}</span>}
                          {offer.note && (
                            <>
                              <span>·</span>
                              <span className="text-slate-500 italic">{offer.note}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900">${offer.price}</div>
                      <div className="text-sm text-slate-600">{offer.estimated_days} {t('offersComparison.days', 'days')}</div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelected(offer.id); }}
                        className={`mt-2 px-4 py-1.5 rounded-lg text-sm transition-all ${
                          selected === offer.id
                            ? 'bg-[#1e3a8a] text-white'
                            : 'border border-[#1e3a8a] text-[#1e3a8a] hover:bg-blue-50'
                        }`}
                      >
                        {selected === offer.id ? t('offersComparison.selected') : t('offersComparison.select')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selected && (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm mb-6">
                <h3 className="font-semibold text-slate-900 mb-4">{t('offersComparison.whatHappensTitle')}</h3>
                <div className="space-y-2">
                  {([
                    t('offersComparison.whatHappens1'),
                    t('offersComparison.whatHappens2'),
                    t('offersComparison.whatHappens3'),
                  ] as string[]).map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm text-slate-600">
                      <CheckCircle className="size-4 text-[#16a34a] flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {acceptError && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
                <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{acceptError}</p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => navigate(-1)}
                className="px-6 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
              >
                {t('common.back')}
              </button>
              <button
                disabled={!selected || accepting}
                onClick={handleAccept}
                className="flex-1 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {accepting ? '…' : t('offersComparison.acceptOffer')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
