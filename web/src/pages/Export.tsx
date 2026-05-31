import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api, adminApi } from '../api';
import { useAuth } from '../auth';
import { useAdmin } from '../admin';

interface ExportOrder { id: string; destination: string; product: string; totalVolume: number; unit: string; departureDate?: string | null; status: string; notes?: string | null; }

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6 };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function ExportOrders() {
  const { member } = useAuth();
  const { admin } = useAdmin();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ destination: 'Termiz - Mozori Sharif', product: '', totalVolume: '100', unit: 'tonna', departureDate: '', notes: '' });
  const [join, setJoin] = useState<{ orderId: string; quantity: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['exports'],
    queryFn: async () => (await api.get<{ count: number; items: ExportOrder[] }>('/api/export')).data,
  });

  const create = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/export', {
      destination: form.destination, product: form.product, totalVolume: parseFloat(form.totalVolume), unit: form.unit,
      departureDate: form.departureDate ? new Date(form.departureDate).toISOString() : undefined,
      notes: form.notes || undefined,
    })).data,
    onSuccess: () => { setShowForm(false); qc.invalidateQueries({ queryKey: ['exports'] }); },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const joinMut = useMutation({
    mutationFn: async () => {
      if (!join) return;
      await api.post(`/api/export/${join.orderId}/join`, { quantity: parseFloat(join.quantity) });
    },
    onSuccess: () => { setJoin(null); qc.invalidateQueries({ queryKey: ['exports'] }); alert("Qo'shildingiz"); },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🚚 Eksport partiyalari</h2>
        <Link to="/" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>← Bosh sahifa</Link>
      </div>

      {admin && !showForm && (
        <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi eksport (admin)</button>
      )}

      {showForm && admin && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3>Yangi eksport partiya</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Yo'nalish" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} placeholder="Mahsulot" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} />
              <input style={INPUT} type="number" placeholder="Umumiy hajm" value={form.totalVolume} onChange={(e) => setForm({ ...form, totalVolume: e.target.value })} />
              <input style={INPUT} placeholder="O'lchov" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <input style={INPUT} type="date" value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} />
            <input style={INPUT} placeholder="Izoh" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} style={BTN}>Saqlash</button>
              <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Eksport partiyalari yo'q.</div>}

      {data?.items.map((o) => (
        <div key={o.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: '0 0 6px 0' }}>{o.product}</h3>
              <div style={{ fontSize: 13, color: '#374151' }}>
                📍 <b>{o.destination}</b> · {o.totalVolume} {o.unit}
              </div>
              {o.departureDate && <div style={{ fontSize: 12, color: '#6B7280' }}>Jo'nash: {new Date(o.departureDate).toLocaleDateString('uz-UZ')}</div>}
              {o.notes && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{o.notes}</div>}
            </div>
            <span style={{ padding: '4px 10px', background: '#1E5FA8', color: '#fff', borderRadius: 12, fontSize: 12 }}>{o.status}</span>
          </div>
          {member && o.status === 'COLLECTING' && (
            <div style={{ marginTop: 12, padding: 8, background: '#ECFDF5', borderRadius: 6 }}>
              {join?.orderId === o.id ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <input style={INPUT} type="number" placeholder={`Miqdor (${o.unit})`} value={join.quantity} onChange={(e) => setJoin({ ...join, quantity: e.target.value })} />
                  <button onClick={() => joinMut.mutate()} style={BTN}>Qo'shilish</button>
                  <button onClick={() => setJoin(null)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
                </div>
              ) : (
                <button onClick={() => setJoin({ orderId: o.id, quantity: '' })} style={{ ...BTN, background: '#16A34A' }}>✋ Partiyaga qo'shilish</button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
