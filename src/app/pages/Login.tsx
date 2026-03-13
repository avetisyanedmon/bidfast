import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Truck, Package, Mail, Lock, Shield } from 'lucide-react';
import { useState } from 'react';

export function Login() {
  const navigate = useNavigate();
  const { role } = useParams();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isCustomer = role === 'customer';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(isCustomer ? '/customer/dashboard' : '/carrier/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-2 mb-4">
            <div className={`p-3 rounded-xl ${isCustomer ? 'bg-[#1e3a8a]' : 'bg-[#f59e0b]'}`}>
              {isCustomer ? <Package className="size-8 text-white" /> : <Truck className="size-8 text-white" />}
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('auth.welcomeBack')}</h1>
          <p className="text-slate-600">
            {t('auth.signInAs', { role: isCustomer ? t('auth.customer') : t('auth.carrier') })}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm mb-2 text-slate-700">{t('auth.email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <input
                  id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                  placeholder={t('auth.emailPlaceholder')} required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm mb-2 text-slate-700">{t('auth.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <input
                  id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                  placeholder={t('auth.passwordPlaceholder')} required
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-slate-600">{t('auth.rememberMe')}</span>
              </label>
              <button type="button" className="text-sm text-[#1e3a8a] hover:underline">
                {t('auth.forgotPassword')}
              </button>
            </div>

            <button
              type="submit"
              className={`w-full py-3 text-white rounded-xl transition-all ${isCustomer ? 'bg-[#1e3a8a] hover:bg-[#1e40af]' : 'bg-[#f59e0b] hover:bg-[#d97706]'}`}
            >
              {t('auth.signInButton')}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-slate-500">{t('auth.orContinueWith')}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm">{t('common.google')}</button>
            <button className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm">{t('common.microsoft')}</button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              {t('auth.noAccount')}{' '}
              <button onClick={() => navigate(`/register/${role}`)} className="text-[#1e3a8a] hover:underline">
                {t('auth.signUp')}
              </button>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
              <Shield className="size-4" />
              <span>{t('common.secureConnection')}</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <button onClick={() => navigate('/role-selection')} className="text-slate-600 hover:text-slate-900 transition-colors text-sm">
            {t('common.changeRole')}
          </button>
        </div>
      </div>
    </div>
  );
}
