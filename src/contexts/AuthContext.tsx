import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, getToken, setToken, clearToken, type BackendUser } from '../lib/api';
import { disconnectSocket } from '../lib/socket';

export type UserRole = 'customer' | 'carrier' | null;

export interface UserProfile {
  fullName: string;
  company: string;
  role: UserRole;
}

export const PENDING_REGISTRATION_KEY = 'bidfast_pending_registration';

interface AuthContextValue {
  user: BackendUser | null;
  role: UserRole;
  token: string | null;
  loading: boolean;
  setRole: (role: UserRole) => void;
  sendOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, otp: string) => Promise<{ error: string | null }>;
  register: (phone: string, otp: string, profile: UserProfile) => Promise<{ error: string | null }>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [token, setTokenState] = useState<string | null>(getToken);
  const [loading, setLoading] = useState(true);
  const [role, setRoleState] = useState<UserRole>(
    () => (localStorage.getItem('bidfast_role') as UserRole) ?? null,
  );

  const setRole = (r: UserRole) => {
    setRoleState(r);
    if (r) localStorage.setItem('bidfast_role', r);
    else localStorage.removeItem('bidfast_role');
  };

  // Restore user from stored token on mount
  useEffect(() => {
    const storedToken = getToken();
    if (!storedToken) {
      setLoading(false);
      return;
    }
    api
      .get<BackendUser>('/users/me')
      .then((u) => {
        setUser(u);
        if (u.role) setRole(u.role);
      })
      .catch(() => {
        clearToken();
        setTokenState(null);
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendOtp = async (phone: string): Promise<{ error: string | null }> => {
    try {
      await api.post('/auth/send-otp', { phone });
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const verifyOtp = async (phone: string, otp: string): Promise<{ error: string | null }> => {
    try {
      const data = await api.post<{ token: string; user: BackendUser }>('/auth/verify-otp', { phone, otp });
      setToken(data.token);
      setTokenState(data.token);
      setUser(data.user);
      if (data.user.role) setRole(data.user.role);
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const register = async (
    phone: string,
    otp: string,
    profile: UserProfile,
  ): Promise<{ error: string | null }> => {
    try {
      const data = await api.post<{ token: string; user: BackendUser }>('/auth/register', {
        phone,
        otp,
        fullName: profile.fullName,
        company: profile.company,
        role: profile.role,
      });
      setToken(data.token);
      setTokenState(data.token);
      setUser(data.user);
      if (data.user.role) setRole(data.user.role);
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<{ error: string | null }> => {
    try {
      const updated = await api.patch<BackendUser>('/users/me', {
        fullName: data.fullName,
        company: data.company,
      });
      setUser(updated);
      if (data.role) setRole(data.role);
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const signOut = () => {
    clearToken();
    setTokenState(null);
    setUser(null);
    setRole(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider
      value={{ user, role, token, loading, setRole, sendOtp, verifyOtp, register, updateProfile, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
