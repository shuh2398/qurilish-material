import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Due {
  id: string;
  memberId: string;
  year: number;
  amount: string;
  status: string;
  dueDate: string;
  paidAt: string | null;
  memberName?: string;
  memberInn?: string;
  memberDistrict?: string;
}

const STATUS = ['PENDING', 'PAID', 'OVERDUE', 'WAIVED'];

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const INPUT: React.CSSProperties = { padding: '6px 10px', fontSize: 13, border: '1px solid #D1D5DB', borderRadius: 6 };
const BTN: React.CSSProperties = { padding: '6px 12px', fontSize: 13, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

function fmtSom(amount: string): string {
  return BigInt(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function AdminDues() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [year, setYear] = useState<string>(String(new Date().getFullYear()));
  const [status, setStatus] = useState<string>('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dues', year, status],
    queryFn: async () => {
      const p = new URLSearchParams();
      if (year) p.set('year', year);
      if (status) p.set('status', status);
      return (await adminApi.get<{ count: number; items: Due[] }>(`/api/admin/dues?${p}`)).data;
    },
    enabled: !!admin,
  });

  const generate = useMutation({
    mutationFn: async () =>
      (await adminApi.post('/api/admin/dues/generate', {
        year: Number(year),
        dueDate: `${year}-12-31T23:59:59Z`,
      })).data,
    onSuccess: (r) => {
      alert(`Yaratildi: ${r.created}, o'tkazib yuborildi: ${r.skipped}`);
      qc.invalidateQueries({ queryKey: ['admin-dues'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const markPaid = useMutation({
    mutationFn: async (id: string) => (await adminApi.post(`/api/admin/dues/${id}/mark-paid`, {})).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-dues'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const total = data?.items.reduce((s, d) => s + BigInt(d.amount), 0n) ?? 0n;
  const paid = data?.items.filter((d) => d.status === 'PAID').reduce((s, d) => s + BigInt(d.amount), 0n) ?? 0n;
  const pending = total - paid;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Badallar reestri</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
          <Link to="/admin/meetings" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Yig'ilishlar</Link>
          <Link to="/admin/issues" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Muammolar</Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input style={INPUT} type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Yil" />
        <select style={INPUT} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Barcha holatlar</option>
          {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => generate.mutate()} disabled={generate.isPending} style={{ ...BTN, background: '#16A34A' }}>
          {generate.isPending ? "Yaratilmoqda…" : `+ ${year}-yil badallari`}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <Stat label="Jami" value={fmtSom(total.toString())} />
        <Stat label="To'langan" value={fmtSom(paid.toString())} color="#16A34A" />
        <Stat label="Qarz" value={fmtSom(pending.toString())} color="#DC2626" />
      </div>

      {isLoading && <div>Yuklanmoqda…</div>}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#F3F4F6' }}>
            <th style={TH}>Korxona</th>
            <th style={TH}>INN</th>
            <th style={TH}>Tuman</th>
            <th style={TH}>Yil</th>
            <th style={TH}>Summa</th>
            <th style={TH}>Holat</th>
            <th style={TH}></th>
          </tr>
        </thead>
        <tbody>
          {data?.items.map((d) => (
            <tr key={d.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
              <td style={TD}>{d.memberName}</td>
              <td style={TD}>{d.memberInn}</td>
              <td style={TD}>{d.memberDistrict}</td>
              <td style={TD}>{d.year}</td>
              <td style={{ ...TD, textAlign: 'right' }}>{fmtSom(d.amount)}</td>
              <td style={TD}>{d.status}</td>
              <td style={TD}>
                {d.status === 'PENDING' && (
                  <button onClick={() => markPaid.mutate(d.id)} disabled={markPaid.isPending} style={{ ...BTN, padding: '4px 10px' }}>
                    ✓ Naqd PAID
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TH: React.CSSProperties = { textAlign: 'left', padding: '8px 12px', fontSize: 12, color: '#6B7280' };
const TD: React.CSSProperties = { padding: '8px 12px', fontSize: 13 };

function Stat({ label, value, color = '#1E5FA8' }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ flex: 1, padding: 12, background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8 }}>
      <div style={{ fontSize: 11, color: '#6B7280' }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 'bold', color }}>{value} so'm</div>
    </div>
  );
}
