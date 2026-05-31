import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Member {
  id: string;
  inn: string;
  companyName: string;
  type: string;
  status: string;
  district: string;
  phone: string;
  products: string[];
}

const STATUSES = ['ACTIVE', 'PENDING', 'SUSPENDED', 'EXPELLED', 'WITHDRAWN'] as const;
const TYPES = ['A', 'B', 'V', 'K', 'O'] as const;

const PAGE: React.CSSProperties = {
  maxWidth: 1200,
  margin: '24px auto',
  padding: 16,
  fontFamily: 'system-ui, sans-serif',
};
const INPUT: React.CSSProperties = {
  padding: '8px 12px',
  fontSize: 14,
  border: '1px solid #D1D5DB',
  borderRadius: 6,
};
const BTN: React.CSSProperties = {
  padding: '8px 14px',
  fontSize: 14,
  background: '#1E5FA8',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};

interface NewMember {
  inn: string;
  companyName: string;
  type: string;
  district: string;
  phone: string;
  products: string;
  directorName: string;
}

export function AdminMembers() {
  const { admin, loading: adminLoading, logout } = useAdmin();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [district, setDistrict] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const list = useQuery({
    queryKey: ['admin-members', q, district],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (district) params.set('district', district);
      const { data } = await adminApi.get<{ count: number; items: Member[] }>(
        `/api/admin/members?${params}`
      );
      return data;
    },
    enabled: !!admin,
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await adminApi.patch(`/api/admin/members/${id}/status`, { status });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-members'] }),
  });

  const create = useMutation({
    mutationFn: async (m: NewMember) => {
      const products = m.products
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await adminApi.post('/api/admin/members', { ...m, products });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-members'] });
      setShowCreate(false);
    },
  });

  if (adminLoading) return <div style={PAGE}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={PAGE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>A'zolar boshqaruvi</h2>
        <div>
          <span style={{ marginRight: 12, color: '#6B7280' }}>admin: {admin.username}</span>
          <button
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            style={{ ...BTN, background: 'transparent', color: '#C0392B', border: '1px solid #C0392B' }}
          >
            Chiqish
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <input style={INPUT} placeholder="Qidiruv (nom yoki INN)" value={q} onChange={(e) => setQ(e.target.value)} />
        <input
          style={INPUT}
          placeholder="Tuman (masalan Kitob)"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />
        <button style={BTN} onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? '✕ Bekor' : '+ Yangi a\'zo'}
        </button>
      </div>

      {showCreate && <CreateForm onSubmit={(m) => create.mutate(m)} err={mutErr(create.error)} />}

      {list.isLoading && <div>Yuklanmoqda…</div>}
      {list.data && (
        <>
          <div style={{ color: '#6B7280', marginBottom: 8 }}>Jami: {list.data.count}</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: '#F2F5FA', textAlign: 'left' }}>
                <th style={TH}>Korxona</th>
                <th style={TH}>INN</th>
                <th style={TH}>Tuman</th>
                <th style={TH}>Telefon</th>
                <th style={TH}>Toifa</th>
                <th style={TH}>Holat</th>
              </tr>
            </thead>
            <tbody>
              {list.data.items.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={TD}>{m.companyName}</td>
                  <td style={TD}>{m.inn}</td>
                  <td style={TD}>{m.district}</td>
                  <td style={TD}>{m.phone}</td>
                  <td style={TD}>{m.type}</td>
                  <td style={TD}>
                    <select
                      value={m.status}
                      onChange={(e) => setStatus.mutate({ id: m.id, status: e.target.value })}
                      style={{ ...INPUT, padding: '4px 8px', fontSize: 13 }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

const TH: React.CSSProperties = { padding: '10px 12px', fontWeight: 600, color: '#374151' };
const TD: React.CSSProperties = { padding: '8px 12px', color: '#111827' };

function mutErr(e: unknown): string | null {
  if (!e) return null;
  return axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato';
}

function CreateForm({ onSubmit, err }: { onSubmit: (m: NewMember) => void; err: string | null }) {
  const [m, setM] = useState<NewMember>({
    inn: '',
    companyName: '',
    type: 'A',
    district: '',
    phone: '',
    products: '',
    directorName: '',
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(m);
      }}
      style={{ background: '#F9FAFB', padding: 16, borderRadius: 8, marginBottom: 16 }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <input style={INPUT} placeholder="INN (9 raqam)" value={m.inn} onChange={(e) => setM({ ...m, inn: e.target.value })} required />
        <input style={INPUT} placeholder="Korxona nomi" value={m.companyName} onChange={(e) => setM({ ...m, companyName: e.target.value })} required />
        <input style={INPUT} placeholder="Tuman" value={m.district} onChange={(e) => setM({ ...m, district: e.target.value })} required />
        <input style={INPUT} placeholder="Telefon (+998…)" value={m.phone} onChange={(e) => setM({ ...m, phone: e.target.value })} required />
        <select style={INPUT} value={m.type} onChange={(e) => setM({ ...m, type: e.target.value })}>
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <input style={INPUT} placeholder="Rahbar F.I.O. (ixtiyoriy)" value={m.directorName} onChange={(e) => setM({ ...m, directorName: e.target.value })} />
        <input style={{ ...INPUT, gridColumn: 'span 2' }} placeholder="Mahsulot(lar), vergul bilan" value={m.products} onChange={(e) => setM({ ...m, products: e.target.value })} />
      </div>
      <button style={{ ...BTN, marginTop: 12 }}>Saqlash</button>
      {err && <div style={{ marginTop: 10, color: '#B91C1C' }}>{err}</div>}
    </form>
  );
}
