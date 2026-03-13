import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { ArrowLeft, Upload, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';

export function CreateOrder() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    cargoType: '', description: '',
    weight: '', pickupCity: '', deliveryCity: '',
    pickupDate: '', budget: '', notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/orders', {
        originCity: formData.pickupCity,
        destinationCity: formData.deliveryCity,
        cargoType: formData.cargoType,
        weight: Number(formData.weight),
        pickupDate: formData.pickupDate,
        description: formData.notes || formData.description || undefined,
        budget: formData.budget ? Number(formData.budget) : undefined,
      });
      navigate('/customer/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate('/customer/dashboard')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6"
        >
          <ArrowLeft className="size-4" />
          {t('common.back')}
        </button>

        <h1 className="text-3xl font-bold text-slate-900 mb-8">{t('createOrder.pageTitle')}</h1>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
            <AlertCircle className="size-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">{t('createOrder.sectionBasic')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.cargoType')}</label>
                <select
                  name="cargoType" value={formData.cargoType} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  required
                >
                  <option value="">{t('createOrder.cargoTypeSelect')}</option>
                  <option>{t('createOrder.cargoTypeGeneral')}</option>
                  <option>{t('createOrder.cargoTypeFragile')}</option>
                  <option>{t('createOrder.cargoTypeHeavy')}</option>
                  <option>{t('createOrder.cargoTypeTemperature')}</option>
                  <option>{t('createOrder.cargoTypeHazardous')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.description')}</label>
                <textarea
                  name="description" value={formData.description} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] min-h-[100px]"
                  placeholder={t('createOrder.descriptionPlaceholder')}
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">{t('createOrder.sectionCargo')}</h2>
            <div>
              <label className="block text-sm mb-2 text-slate-700">{t('createOrder.weight')}</label>
              <input
                name="weight" value={formData.weight} onChange={handleChange} type="number" min="0.1" step="0.1"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder={t('createOrder.weightPlaceholder')} required
              />
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">{t('createOrder.sectionRoute')}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.pickupCity')}</label>
                <input
                  name="pickupCity" value={formData.pickupCity} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder={t('createOrder.pickupCityPlaceholder')} required
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.deliveryCity')}</label>
                <input
                  name="deliveryCity" value={formData.deliveryCity} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder={t('createOrder.deliveryCityPlaceholder')} required
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">{t('createOrder.sectionTiming')}</h2>
            <div>
              <label className="block text-sm mb-2 text-slate-700">{t('createOrder.pickupDate')}</label>
              <input
                name="pickupDate" type="date" value={formData.pickupDate} onChange={handleChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                required
              />
            </div>
          </section>

          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-6">{t('createOrder.sectionAdditional')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.budget')}</label>
                <input
                  name="budget" value={formData.budget} onChange={handleChange} type="number" min="0"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder={t('createOrder.budgetPlaceholder')}
                />
              </div>
              <div>
                <label className="block text-sm mb-2 text-slate-700">{t('createOrder.notes')}</label>
                <textarea
                  name="notes" value={formData.notes} onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] min-h-[100px]"
                  placeholder={t('createOrder.notesPlaceholder')}
                />
              </div>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-[#1e3a8a] transition-colors cursor-pointer">
                <Upload className="size-8 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-700 mb-1">{t('createOrder.uploadLabel')}</p>
                <p className="text-xs text-slate-500">{t('createOrder.uploadDesc')}</p>
              </div>
            </div>
          </section>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/customer/dashboard')}
              className="px-6 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all disabled:opacity-60"
            >
              {submitting ? '…' : t('createOrder.publishButton')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
