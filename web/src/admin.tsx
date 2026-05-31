import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from './api';

interface AdminCtx {
  admin: { username: string } | null;
  loading: boolean;
  login: (token: string, username: string) => void;
  logout: () => void;
}

const Ctx = createContext<AdminCtx>({ admin: null, loading: true, login: () => {}, logout: () => {} });

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<{ username: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('qqmiq_admin_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get<{ admin?: { username: string } }>('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.admin) setAdmin(res.data.admin);
        else localStorage.removeItem('qqmiq_admin_token');
      })
      .catch(() => localStorage.removeItem('qqmiq_admin_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = (token: string, username: string) => {
    localStorage.setItem('qqmiq_admin_token', token);
    setAdmin({ username });
  };
  const logout = () => {
    localStorage.removeItem('qqmiq_admin_token');
    setAdmin(null);
  };

  return <Ctx.Provider value={{ admin, loading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  return useContext(Ctx);
}

// Admin token bilan so'rov yuborish (alohida storage'da)
export function adminAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('qqmiq_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
