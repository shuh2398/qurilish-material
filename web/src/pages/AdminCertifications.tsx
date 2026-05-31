import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Cert {
  id: string;
  type: string;
  number: string;
  issuedBy: string;
  expiresAt: string;
  product: string;
  status: string;
  alertSent: boolean;
  memberName?: string;
}

const STATUSES = ['ACTIVE', 'EXPIRED', 'SUSPENDED'];

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const BTN: React.CSSProperties = { padding: '6px 12px', fontSize: 13, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const INPUT: React.CSSProperties = { padding: '6px 10px', fontSize: 13, border: '1px solid #D1D5DB', borderRadius: 6 };

function daysLeft(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function AdminCertifications() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [status, setStatus] = useState<string>('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-certs', status],
    queryFn: async () => {
      const p = status ? `?status=${status}` : '';
      return (await adminApi.get<{ count: number; items: Cert[] }>(`/api/admin/certifications${p}`)).data;
    },
    enabled: !!admin,
  });

  const notify = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/certifications/notify-expiring', {})).data,
    onSuccess: (r) => {
      alert(`Skaner qilindi: ${r.scanned}, yuborildi: ${r.notified}`);
      qc.invalidateQueries({ queryKey: ['admin-certs'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const setStat = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await adminApi.patch(`/api/admin/certifications/${id}`, { status })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-certs'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Sertifikatlar</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
          <Link to="/admin/dues" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Badallar</Link>
          <Link to="/admin/issues" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Muammolar</Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <select style={INPUT} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Barchasi</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => notify.mutate()} disabled={notify.isPending} style={{ ...BTN, background: '#D97706' }}>
          {notify.isPending ? 'Skaner…' : '🔔 Muddati yaqinlarga bildirishnoma yuborish'}
        </button>
      </div>

      {isLoading && <div>Yuklanmoqda…</div>}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#F3F4F6' }}>
            <th style={TH}>Korxona</th>
            <th style={TH}>Tur</th>
            <th style={TH}>Raqam</th>
            <th style={TH}>Mahsulot</th>
            <th style={TH}>Muddat</th>
            <th style={TH}>Qoldi</th>
            <th style={TH}>Status</th>
            <th style={TH}></th>
          </tr>
        </thead>
        <tbody>
          {data?.items.map((c) => {
            const dl = daysLeft(c.expiresAt);
            return (
              <tr key={c.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                <td style={TD}>{c.memberName}</td>
                <td style={TD}>{c.type}</td>
                <td style={TD}>{c.number}</td>
                <td style={TD}>{c.product}</td>
                <td style={TD}>{new Date(c.expiresAt).toLocaleDateString('uz-UZ')}</td>
                <td style={{ ...TD, color: dl < 0 ? '#DC2626' : (dl <= 30 ? '#D97706' : '#16A34A'), fontWeight: 'bold' }}>
                  {dl < 0 ? `${-dl} kun ortda` : `${dl} kun`}
                </td>
                <td style={TD}>{c.status}</td>
                <td style={TD}>
                  <select
                    value={c.status}
                    onChange={(e) => setStat.mutate({ id: c.id, status: e.target.value })}
                    style={{ ...INPUT, padding: '4px 8px' }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const TH: React.CSSProperties = { textAlign: 'left', padding: '8px 12px', fontSize: 12, color: '#6B7280' };
const TD: React.CSSProperties = { padding: '8px 12px', fontSize: 13 };
