import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Truck, Package, User, Building, Phone, Shield, ChevronDown, CheckCircle } from 'lucide-react';
import { useAuth, PENDING_REGISTRATION_KEY } from '../../contexts/AuthContext';

const COUNTRY_CODES = [
  { code: '+1', flag: '🇺🇸', name: 'US' },
  { code: '+7', flag: '🇷🇺', name: 'RU' },
  { code: '+374', flag: '🇦🇲', name: 'AM' },
  { code: '+44', flag: '🇬🇧', name: 'GB' },
  { code: '+49', flag: '🇩🇪', name: 'DE' },
  { code: '+33', flag: '🇫🇷', name: 'FR' },
  { code: '+86', flag: '🇨🇳', name: 'CN' },
];

export function Register() {
  const navigate = useNavigate();
  const { role } = useParams<{ role: string }>();
  const { t } = useTranslation();
  const { sendOtp } = useAuth();

  const isCustomer = role === 'customer';

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryCode) ?? COUNTRY_CODES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    setError('');
    setLoading(true);

    const fullPhone = `${countryCode}${phone.replace(/\D/g, '')}`;
    const { error } = await sendOtp(fullPhone);

    setLoading(false);

    if (error) {
      setError(error);
      return;
    }

    // Persist registration data so OTPVerify can save it to Supabase after verification
    sessionStorage.setItem(
      PENDING_REGISTRATION_KEY,
      JSON.stringify({ fullName, company, role })
    );

    navigate(`/verify-otp/${role}`, { state: { phone: fullPhone, isRegister: true } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center p-4 rounded-2xl mb-4 ${isCustomer ? 'bg-[#1e3a8a]' : 'bg-[#f59e0b]'}`}>
            {isCustomer ? <Package className="size-9 text-white" /> : <Truck className="size-9 text-white" />}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('auth.createAccount')}</h1>
          <p className="text-slate-600">
            {t('auth.registerAs', { role: isCustomer ? t('auth.customer') : t('auth.carrier') })}
          </p>
        </div>

        {/* Role badge */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl mb-6 border ${isCustomer ? 'bg-blue-50 border-blue-100 text-[#1e3a8a]' : 'bg-amber-50 border-amber-100 text-[#d97706]'}`}>
          <CheckCircle className="size-4 flex-shrink-0" />
          <span className="text-sm font-medium">
            {isCustomer ? t('roleSelection.customerTitle') : t('roleSelection.carrierTitle')}
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">{t('auth.fullName')}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                  placeholder={t('auth.fullNamePlaceholder')}
                  required
                />
              </div>
            </div>

            {/* Company */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">{t('auth.companyName')}</label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                  placeholder={t('auth.companyPlaceholder')}
                  required
                />
              </div>
            </div>

            {/* Phone number */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">{t('auth.phoneNumber')}</label>
              <div className="flex gap-2">
                {/* Country code */}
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

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 rounded"
              />
              <span className="text-sm text-slate-600">{t('auth.agreeTerms')}</span>
            </label>

            <button
              type="submit"
              disabled={loading || !phone || !fullName || !company || !agreed}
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
                t('auth.createAccountButton')
              )}
            </button>
          </form>

          {/* Already have account */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              {t('auth.hasAccount')}{' '}
              <button
                onClick={() => navigate(`/login/${role}`)}
                className="text-[#1e3a8a] hover:underline font-medium"
              >
                {t('common.signIn')}
              </button>
            </p>
          </div>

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
