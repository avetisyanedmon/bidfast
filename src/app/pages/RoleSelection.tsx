import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Package, Truck, ArrowRight, CheckCircle } from 'lucide-react';

export function RoleSelection() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">{t('roleSelection.title')}</h1>
          <p className="text-lg text-slate-600">{t('roleSelection.subtitle')}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Customer Card */}
          <div className="bg-white rounded-2xl p-8 border-2 border-slate-200 hover:border-[#1e3a8a] transition-all shadow-lg hover:shadow-xl group">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-blue-100 group-hover:bg-[#1e3a8a] rounded-2xl flex items-center justify-center mb-6 transition-colors">
                <Package className="size-10 text-[#1e3a8a] group-hover:text-white transition-colors" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">{t('roleSelection.customerTitle')}</h2>
              <p className="text-slate-600 mb-6">{t('roleSelection.customerDesc')}</p>
              <div className="space-y-3 mb-8 w-full">
                {(['customerFeature1', 'customerFeature2', 'customerFeature3'] as const).map((key) => (
                  <div key={key} className="flex items-start gap-3 text-left">
                    <CheckCircle className="size-5 text-[#16a34a] flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700">{t(`roleSelection.${key}`)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/register/customer')}
                className="w-full px-6 py-3 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all flex items-center justify-center gap-2 group/btn"
              >
                {t('roleSelection.customerButton')}
                <ArrowRight className="size-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/login/customer')}
                className="mt-3 text-sm text-slate-600 hover:text-[#1e3a8a] transition-colors"
              >
                {t('roleSelection.customerSignIn')}
              </button>
            </div>
          </div>

          {/* Carrier Card */}
          <div className="bg-white rounded-2xl p-8 border-2 border-slate-200 hover:border-[#1e3a8a] transition-all shadow-lg hover:shadow-xl group">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-amber-100 group-hover:bg-[#f59e0b] rounded-2xl flex items-center justify-center mb-6 transition-colors">
                <Truck className="size-10 text-[#f59e0b] group-hover:text-white transition-colors" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">{t('roleSelection.carrierTitle')}</h2>
              <p className="text-slate-600 mb-6">{t('roleSelection.carrierDesc')}</p>
              <div className="space-y-3 mb-8 w-full">
                {(['carrierFeature1', 'carrierFeature2', 'carrierFeature3'] as const).map((key) => (
                  <div key={key} className="flex items-start gap-3 text-left">
                    <CheckCircle className="size-5 text-[#16a34a] flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700">{t(`roleSelection.${key}`)}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/register/carrier')}
                className="w-full px-6 py-3 bg-[#f59e0b] text-white rounded-xl hover:bg-[#d97706] transition-all flex items-center justify-center gap-2 group/btn"
              >
                {t('roleSelection.carrierButton')}
                <ArrowRight className="size-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/login/carrier')}
                className="mt-3 text-sm text-slate-600 hover:text-[#f59e0b] transition-colors"
              >
                {t('roleSelection.carrierSignIn')}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            {t('common.backToHome')}
          </button>
        </div>
      </div>
    </div>
  );
}
