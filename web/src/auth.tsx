import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from './api';

export interface Member {
  id: string;
  inn: string;
  companyName: string;
  district: string;
  type: string;
  status: string;
  phone: string;
  products: string[];
  directorName?: string | null;
}

interface AuthCtx {
  member: Member | null;
  loading: boolean;
  login: (token: string, member: Member) => void;
  logout: () => void;
  setMember: (m: Member) => void;
}

const Ctx = createContext<AuthCtx>({
  member: null,
  loading: true,
  login: () => {},
  logout: () => {},
  setMember: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('qqmiq_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get<{ member: Member }>('/api/auth/me')
      .then((res) => setMember(res.data.member))
      .catch(() => localStorage.removeItem('qqmiq_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = (token: string, m: Member) => {
    localStorage.setItem('qqmiq_token', token);
    setMember(m);
  };

  const logout = () => {
    localStorage.removeItem('qqmiq_token');
    setMember(null);
  };

  return (
    <Ctx.Provider value={{ member, loading, login, logout, setMember }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
