import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { MessageSquare, ArrowLeft, RotateCcw, Shield } from 'lucide-react';
import { useAuth, PENDING_REGISTRATION_KEY, type UserProfile } from '../../../contexts/AuthContext';

const OTP_LENGTH = 6;

export function OTPVerify() {
  const navigate = useNavigate();
  const { role } = useParams<{ role: string }>();
  const location = useLocation();
  const { t } = useTranslation();
  const { verifyOtp, sendOtp, register, setRole, user } = useAuth();

  const phone: string = location.state?.phone ?? '';
  const isRegister: boolean = location.state?.isRegister ?? false;

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  // pendingDestination is set after successful OTP — navigation fires once user is in context
  const [pendingDestination, setPendingDestination] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!phone) {
      navigate(`/login/${role}`, { replace: true });
    }
  }, [phone, role, navigate]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Navigate only once the auth context has the user set — avoids ProtectedRoute race condition.
  // Use user.role (from server) rather than the URL :role param so a carrier who accidentally
  // opens /verify-otp/customer still lands on the correct dashboard.
  useEffect(() => {
    if (pendingDestination && user) {
      const destination = user.role === 'customer' ? '/customer/dashboard' : '/carrier/dashboard';
      navigate(destination, { replace: true });
    }
  }, [pendingDestination, user, navigate]);

  const handleVerify = async (token: string) => {
    if (token.length !== OTP_LENGTH) return;
    setLoading(true);
    setError('');

    let err: string | null = null;

    if (isRegister) {
      const raw = sessionStorage.getItem(PENDING_REGISTRATION_KEY);
      if (raw) {
        try {
          const pending = JSON.parse(raw) as UserProfile;
          sessionStorage.removeItem(PENDING_REGISTRATION_KEY);
          if (pending.role) setRole(pending.role);
          const result = await register(phone, token, pending);
          err = result.error;
        } catch {
          sessionStorage.removeItem(PENDING_REGISTRATION_KEY);
          err = 'Registration data missing. Please register again.';
        }
      } else {
        err = 'Registration data missing. Please register again.';
      }
    } else {
      const result = await verifyOtp(phone, token);
      err = result.error;
    }

    setLoading(false);

    if (err) {
      setError(err);
      setDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
      return;
    }

    // Signal that auth succeeded — the useEffect above will derive the correct
    // destination from user.role once the context has been updated.
    setPendingDestination('ready');
  };

  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setError('');

    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (next.every((d) => d !== '') && cleaned) {
      handleVerify(next.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (pasted.length === OTP_LENGTH) {
      const next = pasted.split('');
      setDigits(next);
      inputRefs.current[OTP_LENGTH - 1]?.focus();
      handleVerify(pasted);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError('');
    const { error: sendErr } = await sendOtp(phone);
    if (sendErr) {
      setError(sendErr);
      return;
    }
    setResendCooldown(60);
    setDigits(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
  };

  const maskedPhone = phone.replace(/(\+\d{1,4})(\d+)(\d{2})/, (_, cc, mid, end) =>
    `${cc} ${'•'.repeat(mid.length)} ${end}`,
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1e3a8a] rounded-2xl mb-4">
            <MessageSquare className="size-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('auth.otpTitle')}</h1>
          <p className="text-slate-600">
            {t('auth.otpSentTo')}{' '}
            <span className="font-semibold text-slate-900">{maskedPhone || phone}</span>
          </p>
          {isRegister && (
            <p className="mt-2 text-sm text-slate-500">{t('auth.otpRegisterHint')}</p>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl transition-all outline-none
                  ${digit ? 'border-[#1e3a8a] bg-blue-50 text-[#1e3a8a]' : 'border-slate-200 bg-slate-50'}
                  ${error ? 'border-red-400 bg-red-50 text-red-600' : ''}
                  focus:border-[#1e3a8a] focus:ring-2 focus:ring-[#1e3a8a]/20`}
                disabled={loading}
              />
            ))}
          </div>

          {error && (
            <p className="text-center text-sm text-red-600 mb-4 flex items-center justify-center gap-1">
              <span>⚠</span> {error}
            </p>
          )}

          {loading && (
            <div className="flex items-center justify-center gap-2 text-slate-600 mb-4">
              <span className="size-4 border-2 border-slate-300 border-t-[#1e3a8a] rounded-full animate-spin" />
              <span className="text-sm">{t('auth.verifying')}</span>
            </div>
          )}

          <button
            onClick={() => handleVerify(digits.join(''))}
            disabled={digits.some((d) => !d) || loading}
            className="w-full py-3.5 bg-[#1e3a8a] text-white rounded-xl hover:bg-[#1e40af] transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {t('auth.verifyOtp')}
          </button>

          <div className="text-center">
            <p className="text-sm text-slate-600 mb-2">{t('auth.didntReceive')}</p>
            <button
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="flex items-center justify-center gap-1.5 mx-auto text-sm text-[#1e3a8a] hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="size-3.5" />
              {resendCooldown > 0
                ? t('auth.resendIn', { seconds: resendCooldown })
                : t('auth.resendOtp')}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Shield className="size-4" />
            <span>{t('common.secureConnection')}</span>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 mx-auto text-slate-600 hover:text-slate-900 transition-colors text-sm"
          >
            <ArrowLeft className="size-4" />
            {t('auth.changePhone')}
          </button>
        </div>
      </div>
    </div>
  );
}
