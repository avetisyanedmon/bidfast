import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Truck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  size?: 'sm' | 'md';
}

export function AppLogo({ size = 'md' }: Props) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, role } = useAuth();

  const handleClick = () => {
    if (user && role === 'carrier') {
      navigate('/carrier/dashboard');
    } else if (user && role === 'customer') {
      navigate('/customer/dashboard');
    } else {
      navigate('/');
    }
  };

  const iconSize = size === 'sm' ? 'size-5' : 'size-6';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 hover:opacity-80 transition-opacity"
    >
      <div className="bg-[#1e3a8a] p-2 rounded-lg">
        <Truck className={`${iconSize} text-white`} />
      </div>
      <span className={`${textSize} font-semibold text-[#1e3a8a]`}>
        {t('common.appName')}
      </span>
    </button>
  );
}
