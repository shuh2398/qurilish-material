import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

const BOX: React.CSSProperties = { maxWidth: 700, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function AdminFinance() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    category: 'ma\'muriy', title: '', amount: '', direction: 'OUTCOME' as 'INCOME' | 'OUTCOME',
    source: '', documentUrl: '', spentAt: new Date().toISOString().slice(0, 10),
  });

  const create = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/finance/expenses', {
      category: form.category, title: form.title, amount: form.amount,
      direction: form.direction, source: form.source || undefined,
      documentUrl: form.documentUrl || undefined,
      spentAt: new Date(form.spentAt).toISOString(),
    })).data,
    onSuccess: () => {
      setForm({ ...form, title: '', amount: '', source: '', documentUrl: '' });
      qc.invalidateQueries();
      alert("Yozildi");
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Moliya yozuvi</h2>
        <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
      </div>
      <p style={{ color: '#6B7280' }}>Tranzaktsiya qo'shsangiz, ommaviy moliya sahifasida darrov ko'rinadi.</p>

      <div style={{ display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <select style={INPUT} value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value as 'INCOME' | 'OUTCOME' })}>
            <option value="INCOME">Kirim</option>
            <option value="OUTCOME">Chiqim</option>
          </select>
          <input style={INPUT} placeholder="Kategoriya" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        </div>
        <input style={INPUT} placeholder="Sarlavha (masalan: Q3 marketing kampaniya)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div style={{ display: 'flex', gap: 8 }}>
          <input style={INPUT} placeholder="Summa (so'm)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input style={INPUT} type="date" value={form.spentAt} onChange={(e) => setForm({ ...form, spentAt: e.target.value })} />
        </div>
        <input style={INPUT} placeholder="Manba (badal / grant / komissiya)" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
        <input style={INPUT} placeholder="Hujjat URL (chek/shartnoma)" value={form.documentUrl} onChange={(e) => setForm({ ...form, documentUrl: e.target.value })} />
        <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>
          {create.isPending ? 'Saqlanmoqda…' : 'Saqlash'}
        </button>
      </div>
    </div>
  );
}
