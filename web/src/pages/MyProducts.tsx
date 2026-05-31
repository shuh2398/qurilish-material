import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Product {
  id: string; name: string; category: string; unit: string; capacity?: number | null;
  priceFrom?: string | null; certified: boolean; inStock: boolean; photoUrl?: string | null;
}

const BOX: React.CSSProperties = { maxWidth: 900, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function MyProducts() {
  const { member, loading } = useAuth();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', unit: 'tonna', capacity: '', priceFrom: '', certified: false, photoUrl: '' });
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['my-products', member?.id],
    queryFn: async () => (await api.get<{ count: number; items: Product[] }>(`/api/products?memberId=${member?.id}`)).data,
    enabled: !!member,
  });

  const create = useMutation({
    mutationFn: async () =>
      (await api.post('/api/products', {
        name: form.name,
        category: form.category,
        unit: form.unit,
        capacity: form.capacity ? parseFloat(form.capacity) : undefined,
        priceFrom: form.priceFrom || undefined,
        certified: form.certified,
        photoUrl: form.photoUrl || undefined,
      })).data,
    onSuccess: () => {
      setShowForm(false); setErr(null);
      setForm({ name: '', category: '', unit: 'tonna', capacity: '', priceFrom: '', certified: false, photoUrl: '' });
      qc.invalidateQueries({ queryKey: ['my-products'] });
    },
    onError: (e) => setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const toggleStock = useMutation({
    mutationFn: async ({ id, inStock }: { id: string; inStock: boolean }) =>
      (await api.patch(`/api/products/${id}`, { inStock })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-products'] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => await api.delete(`/api/products/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-products'] }),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!member) return <Navigate to="/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>📦 Mahsulotlarim</h2>
        <Link to="/" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>← Bosh sahifa</Link>
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={BTN}>+ Yangi mahsulot</button>}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA', marginTop: 12 }}>
          <h3>Mahsulot qo'shish</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Nom (masalan: Sement M400)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} placeholder="Kategoriya" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <input style={INPUT} placeholder="O'lchov" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} type="number" placeholder="Yillik quvvat" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              <input style={INPUT} placeholder={`Narx (so'm / ${form.unit})`} value={form.priceFrom} onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} />
            </div>
            <input style={INPUT} placeholder="Rasm URL (ixtiyoriy)" value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={form.certified} onChange={(e) => setForm({ ...form, certified: e.target.checked })} />
              Sertifikatlangan
            </label>
            {err && <div style={{ color: '#B91C1C' }}>{err}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>Saqlash</button>
              <button onClick={() => { setShowForm(false); setErr(null); }} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        {isLoading && <div>Yuklanmoqda…</div>}
        {data?.items.map((p) => (
          <div key={p.id} style={CARD}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>{p.name}</h3>
                <div style={{ fontSize: 13, color: '#6B7280' }}>{p.category} · {p.unit}</div>
                {p.priceFrom && <div style={{ fontSize: 14, marginTop: 4 }}>{BigInt(p.priceFrom).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm / {p.unit}</div>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                <label style={{ fontSize: 12 }}>
                  <input type="checkbox" checked={p.inStock} onChange={(e) => toggleStock.mutate({ id: p.id, inStock: e.target.checked })} /> Mavjud
                </label>
                <button onClick={() => { if (confirm("O'chirishni tasdiqlaysizmi?")) remove.mutate(p.id); }} style={{ ...BTN, padding: '4px 10px', background: '#DC2626' }}>O'chirish</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
