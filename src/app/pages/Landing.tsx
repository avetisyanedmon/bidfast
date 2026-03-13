import { useNavigate, Navigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Truck, Package, Shield, Users, CheckCircle, Lock, Zap } from 'lucide-react';
import { AppLogo } from '../components/AppLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useAuth } from '../../contexts/AuthContext';

export function Landing() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, role, loading } = useAuth();

  if (loading) return null;

  if (user) {
    const dest = role === 'carrier' ? '/carrier/dashboard' : '/customer/dashboard';
    return <Navigate to={dest} replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <AppLogo />
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <button
              onClick={() => navigate('/login/customer')}
              className="px-4 py-2 text-[#1e3a8a] hover:bg-slate-50 rounded-lg transition-colors"
            >
              {t('common.signIn')}
            </button>
            <button
              onClick={() => navigate('/role-selection')}
              className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e40af] transition-colors"
            >
              {t('common.getStarted')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-[#1e3a8a] rounded-full mb-6">
              <Zap className="size-4" />
              <span className="text-sm">{t('landing.badge')}</span>
            </div>
            <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
              {t('landing.heroTitle')}
            </h1>
            <p className="text-xl text-slate-600 mb-8">{t('landing.heroDescription')}</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/role-selection')}
                className="px-8 py-4 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
              >
                <Package className="size-5" />
                {t('landing.publishOrder')}
              </button>
              <button
                onClick={() => navigate('/carrier/marketplace')}
                className="px-8 py-4 bg-white text-[#1e3a8a] border-2 border-[#1e3a8a] rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <Truck className="size-5" />
                {t('landing.findOrders')}
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="bg-gradient-to-br from-[#1e3a8a] to-blue-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="space-y-6">
                {[
                  { icon: Package, title: t('landing.step1Title'), desc: t('landing.step1Desc') },
                  { icon: Users, title: t('landing.step2Title'), desc: t('landing.step2Desc') },
                  { icon: CheckCircle, title: t('landing.step3Title'), desc: t('landing.step3Desc') },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4">
                    <div className="bg-white/20 p-3 rounded-lg">
                      <Icon className="size-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{title}</h3>
                      <p className="text-sm text-blue-100">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">{t('landing.whyTitle')}</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">{t('landing.whySubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Zap, bg: 'bg-blue-100', color: 'text-[#1e3a8a]', title: t('landing.feature1Title'), desc: t('landing.feature1Desc') },
              { icon: Shield, bg: 'bg-green-100', color: 'text-[#16a34a]', title: t('landing.feature2Title'), desc: t('landing.feature2Desc') },
              { icon: CheckCircle, bg: 'bg-amber-100', color: 'text-[#f59e0b]', title: t('landing.feature3Title'), desc: t('landing.feature3Desc') },
              { icon: Lock, bg: 'bg-purple-100', color: 'text-purple-600', title: t('landing.feature4Title'), desc: t('landing.feature4Desc') },
            ].map(({ icon: Icon, bg, color, title, desc }) => (
              <div key={title} className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 ${bg} ${color} rounded-2xl mb-4`}>
                  <Icon className="size-8" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-[#1e3a8a] to-blue-700 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center text-white">
          <h2 className="text-4xl font-bold mb-6">{t('landing.ctaTitle')}</h2>
          <p className="text-xl text-blue-100 mb-8">{t('landing.ctaSubtitle')}</p>
          <button
            onClick={() => navigate('/role-selection')}
            className="px-10 py-4 bg-white text-[#1e3a8a] rounded-xl hover:bg-blue-50 transition-all shadow-xl"
          >
            {t('landing.ctaButton')}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-[#1e3a8a] p-2 rounded-lg">
              <Truck className="size-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-white">{t('common.appName')}</span>
          </div>
          <p className="text-sm">{t('landing.footerCopyright')}</p>
        </div>
      </footer>
    </div>
  );
}
