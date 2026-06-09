import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { authApi, clearToken, getToken } from '../api';
import { userApi } from '../api/user';
import type { LoginVo, UserProfileVo } from '../types/backend';

interface AuthContextType {
  isLoggedIn: boolean;
  userInfo: UserProfileVo | null;
  session: LoginVo | null;
  loading: boolean;
  login: (account: string, password?: string, code?: string, captchaVerifyParam?: string) => Promise<LoginVo>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  userInfo: null,
  session: null,
  loading: false,
  login: async () => {
    throw new Error('AuthProvider is not mounted');
  },
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LoginVo | null>(null);
  const [userInfo, setUserInfo] = useState<UserProfileVo | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  const refreshUser = async () => {
    const profile = await userApi.me();
    setUserInfo(profile);
  };

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const userId = await authApi.check();
        const profile = await userApi.me();
        if (!mounted) return;
        setSession({
          token: getToken() || '',
          userId,
          username: String(profile.phone || profile.memberId || userId),
          role: 'Customer',
        });
        setUserInfo(profile);
      } catch {
        clearToken();
        if (!mounted) return;
        setSession(null);
        setUserInfo(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    restoreSession();

    const handleUnauthorized = () => {
      setSession(null);
      setUserInfo(null);
    };
    window.addEventListener('yxshop:unauthorized', handleUnauthorized);

    return () => {
      mounted = false;
      window.removeEventListener('yxshop:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (account: string, password?: string, code?: string, captchaVerifyParam?: string) => {
    const nextSession = await authApi.login({ account, password, code, captchaVerifyParam, scene: code ? 'login' : undefined });
    setSession(nextSession);
    await refreshUser();
    return nextSession;
  };

  const logout = async () => {
    await authApi.logout();
    setSession(null);
    setUserInfo(null);
  };

  const value = useMemo<AuthContextType>(() => ({
    isLoggedIn: Boolean(session || getToken()),
    userInfo,
    session,
    loading,
    login,
    logout,
    refreshUser,
  }), [session, userInfo, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
