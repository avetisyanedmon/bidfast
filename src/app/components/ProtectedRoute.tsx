import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  children: React.ReactNode;
  requiredRole?: 'customer' | 'carrier';
}

export function ProtectedRoute({ children, requiredRole }: Props) {
  const { user, role, loading, token } = useAuth();
  const location = useLocation();

  // Show spinner while initial auth check runs OR while we have a token but user
  // hasn't been hydrated yet (avoids redirect race condition after login)
  if (loading || (token && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <span className="size-10 border-4 border-slate-200 border-t-[#1e3a8a] rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
