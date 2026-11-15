import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api, apiMessage, ensureCsrfToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      return data.data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ensureCsrfToken().catch(() => {});
    refresh();
  }, [refresh]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser((current) => {
        if (current) toast.error('Your session has ended. Please sign in again.');
        return null;
      });
    };
    window.addEventListener('ths:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ths:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setUser(data.data.user);
    toast.success('Welcome back.');
    return data.data.user;
  }, []);

  const setup = useCallback(async (payload) => {
    const { data } = await api.post('/auth/setup', payload);
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      if (error?.response?.status !== 401) toast.error(apiMessage(error, 'Could not sign out cleanly.'));
    } finally {
      setUser(null);
      await ensureCsrfToken().catch(() => {});
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const { data } = await api.post('/auth/change-password', { currentPassword, newPassword });
    setUser(null);
    return data.message;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isSuperAdmin: user?.role === 'super_admin',
      canManage: user?.role === 'super_admin' || user?.role === 'admin',
      refresh,
      login,
      logout,
      setup,
      changePassword,
    }),
    [user, loading, refresh, login, logout, setup, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
