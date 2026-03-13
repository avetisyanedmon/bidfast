import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Truck, Package, Phone, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

const COUNTRY_CODES = [
  { code: '+1', flag: '🇺🇸', name: 'US' },
  { code: '+7', flag: '🇷🇺', name: 'RU' },
  { code: '+374', flag: '🇦🇲', name: 'AM' },
  { code: '+44', flag: '🇬🇧', name: 'GB' },
  { code: '+49', flag: '🇩🇪', name: 'DE' },
  { code: '+33', flag: '🇫🇷', name: 'FR' },
  { code: '+86', flag: '🇨🇳', name: 'CN' },
];

export function PhoneLogin() {
  const navigate = useNavigate();
  const { role } = useParams<{ role: string }>();
  const { t } = useTranslation();
  const { sendOtp, setRole } = useAuth();

  const [countryCode, setCountryCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const isCustomer = role === 'customer';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const fullPhone = `${countryCode}${phone.replace(/\D/g, '')}`;
    const { error } = await sendOtp(fullPhone);

    setLoading(false);

    if (error) {
      setError(error);
      return;
    }

    if (role === 'customer' || role === 'carrier') {
      setRole(role);
    }

    navigate(`/verify-otp/${role}`, { state: { phone: fullPhone } });
  };

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryCode) ?? COUNTRY_CODES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center p-4 rounded-2xl mb-4 ${isCustomer ? 'bg-[#1e3a8a]' : 'bg-[#f59e0b]'}`}>
            {isCustomer ? <Package className="size-9 text-white" /> : <Truck className="size-9 text-white" />}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {t('auth.welcomeBack')}
          </h1>
          <p className="text-slate-600">
            {t('auth.signInAs', { role: isCustomer ? t('auth.customer') : t('auth.carrier') })}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('auth.phoneNumber')}
              </label>

              <div className="flex gap-2">
                {/* Country code dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-1.5 px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors min-w-[90px]"
                  >
                    <span className="text-lg">{selectedCountry.flag}</span>
                    <span className="text-sm font-medium text-slate-700">{countryCode}</span>
                    <ChevronDown className="size-3.5 text-slate-400" />
                  </button>
                  {showDropdown && (
                    <div className="absolute top-full mt-1 left-0 bg-white border border-slate-200 rounded-xl shadow-xl z-20 min-w-[160px]">
                      {COUNTRY_CODES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => { setCountryCode(c.code); setShowDropdown(false); }}
                          className="flex items-center gap-2 w-full px-4 py-2.5 hover:bg-slate-50 transition-colors text-left first:rounded-t-xl last:rounded-b-xl"
                        >
                          <span className="text-lg">{c.flag}</span>
                          <span className="text-sm text-slate-700">{c.name}</span>
                          <span className="text-sm text-slate-500 ml-auto">{c.code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Phone input */}
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder={t('auth.phonePlaceholder')}
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <span>⚠</span> {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !phone}
              className={`w-full py-3.5 text-white rounded-xl transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                isCustomer ? 'bg-[#1e3a8a] hover:bg-[#1e40af]' : 'bg-[#f59e0b] hover:bg-[#d97706]'
              }`}
            >
              {loading ? (
                <>
                  <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t('auth.sendingOtp')}
                </>
              ) : (
                t('auth.sendOtp')
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Shield className="size-4" />
            <span>{t('common.secureConnection')}</span>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/role-selection')}
            className="text-slate-600 hover:text-slate-900 transition-colors text-sm"
          >
            {t('common.changeRole')}
          </button>
        </div>
      </div>
    </div>
  );
}
