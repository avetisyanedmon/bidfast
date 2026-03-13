import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle, Phone, Building, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Profile() {
  const navigate = useNavigate();
  const { role } = useParams();
  const { t } = useTranslation();
  const { signOut, user } = useAuth();
  const isCarrier = (role ?? user?.role) === 'carrier';

  const initials = user?.full_name
    ? user.full_name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-6"
        >
          <ArrowLeft className="size-4" />
          {t('common.back')}
        </button>

        <div className="bg-gradient-to-r from-[#1e3a8a] to-blue-600 rounded-2xl p-8 text-white mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-4xl font-bold">
                {initials}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold">{user?.full_name || '—'}</h1>
                  <span className="flex items-center gap-1 px-2.5 py-0.5 bg-white/20 rounded-full text-xs">
                    <CheckCircle className="size-3" />
                    {t('profile.verified')}
                  </span>
                </div>
                <p className="text-blue-200 text-sm">{user?.company || '—'}</p>
                <p className="text-blue-300 text-xs mt-1 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('profile.contactInfo')}</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="size-5 text-slate-400" />
                  <div>
                    <div className="text-xs text-slate-500">{t('profile.phone')}</div>
                    <div className="text-sm text-slate-900">{user?.phone || '—'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Building className="size-5 text-slate-400" />
                  <div>
                    <div className="text-xs text-slate-500">{t('profile.company')}</div>
                    <div className="text-sm text-slate-900">{user?.company || '—'}</div>
                  </div>
                </div>
              </div>
            </div>

            {isCarrier && (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('profile.serviceDetails')}</h2>
                <p className="text-sm text-slate-500">Service details will be available in a future update.</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-lg text-slate-900 mb-4">{t('profile.quickActions')}</h2>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors text-left">
                  <Settings className="size-5 text-slate-400" />
                  {t('common.accountSettings')}
                </button>
                <button
                  onClick={signOut}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors text-left"
                >
                  <LogOut className="size-5" />
                  {t('common.signOut')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
