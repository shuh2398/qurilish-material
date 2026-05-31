import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Campaign { id: string; title: string; channel: string; budget?: string | null; pq365Cover: boolean; status: string; startDate?: string | null; endDate?: string | null; notes?: string | null; }

const BOX: React.CSSProperties = { maxWidth: 1000, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function AdminMarketing() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', channel: 'OAV', budget: '', pq365Cover: false, startDate: '', endDate: '', notes: '' });

  const { data } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => (await adminApi.get<{ count: number; items: Campaign[] }>('/api/admin/marketing')).data,
    enabled: !!admin,
  });

  const create = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/marketing', {
      title: form.title,
      channel: form.channel,
      budget: form.budget || undefined,
      pq365Cover: form.pq365Cover,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
      notes: form.notes || undefined,
    })).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ title: '', channel: 'OAV', budget: '', pq365Cover: false, startDate: '', endDate: '', notes: '' });
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Marketing</h2>
        <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi kampaniya</button>}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3>Yangi marketing kampaniya</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Sarlavha" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <select style={INPUT} value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
              <option value="OAV">OAV (Ommaviy Axborot Vositalari)</option>
              <option value="Ko'rgazma">Ko'rgazma</option>
              <option value="Onlayn">Onlayn (Facebook, Instagram, Telegram)</option>
              <option value="Print">Print/banner</option>
              <option value="Boshqa">Boshqa</option>
            </select>
            <input style={INPUT} placeholder="Byudjet (so'm)" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              <input style={INPUT} type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={form.pq365Cover} onChange={(e) => setForm({ ...form, pq365Cover: e.target.checked })} />
              PQ-365 kompensatsiyasiga kiritilgan
            </label>
            <textarea style={{ ...INPUT, minHeight: 60 }} placeholder="Izoh" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>Saqlash</button>
              <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {data?.items.map((c) => (
        <div key={c.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ margin: 0 }}>{c.title}</h3>
              <div style={{ fontSize: 13, color: '#374151', marginTop: 4 }}>
                Kanal: <b>{c.channel}</b>
                {c.budget && <> · Byudjet: {BigInt(c.budget).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm</>}
                {c.pq365Cover && <span style={{ marginLeft: 8, padding: '2px 6px', background: '#D97706', color: '#fff', borderRadius: 4, fontSize: 11 }}>PQ-365</span>}
              </div>
              {c.notes && <div style={{ marginTop: 6, fontSize: 13, color: '#6B7280' }}>{c.notes}</div>}
            </div>
            <span style={{ padding: '4px 10px', background: '#1E5FA8', color: '#fff', borderRadius: 12, fontSize: 12 }}>{c.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
