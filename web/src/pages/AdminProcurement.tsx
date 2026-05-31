import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi, api } from '../api';
import { useAdmin } from '../admin';

interface Procurement {
  id: string;
  title: string;
  material: string;
  unit: string;
  status: string;
  deadline: string;
}

interface Offer { id: string; supplierName: string; pricePerUnit: string; totalQuantity: number; deliveryDays: number; isSelected: boolean; }

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const BTN: React.CSSProperties = { padding: '6px 14px', fontSize: 13, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const INPUT: React.CSSProperties = { padding: '6px 10px', fontSize: 13, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };

export function AdminProcurement() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', material: '', unit: 'tonna', minQuantity: '100', deadline: '', notes: '' });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [offer, setOffer] = useState({ supplierName: '', supplierPhone: '', pricePerUnit: '', totalQuantity: '', deliveryDays: '7', notes: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-procurements'],
    queryFn: async () => (await adminApi.get<{ count: number; items: Procurement[] }>('/api/procurement')).data,
    enabled: !!admin,
  });

  const create = useMutation({
    mutationFn: async () =>
      (await adminApi.post('/api/admin/procurement', {
        title: form.title,
        material: form.material,
        unit: form.unit,
        minQuantity: parseFloat(form.minQuantity),
        deadline: new Date(form.deadline).toISOString(),
        notes: form.notes || undefined,
      })).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ title: '', material: '', unit: 'tonna', minQuantity: '100', deadline: '', notes: '' });
      qc.invalidateQueries({ queryKey: ['admin-procurements'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const changeStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await adminApi.patch(`/api/admin/procurement/${id}/status`, { status })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-procurements'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Ulgurji xaridlar</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
          <Link to="/admin/dues" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Badallar</Link>
          <Link to="/admin/projects" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Loyihalar</Link>
        </div>
      </div>

      {!showForm && (
        <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi xarid so'rovi</button>
      )}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3>Yangi xarid so'rovi</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Sarlavha (masalan: Sement M400 — Q3 ulgurji)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} placeholder="Material" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
              <input style={INPUT} placeholder="O'lchov" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              <input style={INPUT} type="number" placeholder="Min miqdor" value={form.minQuantity} onChange={(e) => setForm({ ...form, minQuantity: e.target.value })} />
            </div>
            <input style={INPUT} type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            <textarea style={{ ...INPUT, minHeight: 60 }} placeholder="Izoh (ixtiyoriy)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>{create.isPending ? 'Saqlanmoqda…' : 'Saqlash'}</button>
              <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {isLoading && <div>Yuklanmoqda…</div>}
      {data?.items.map((p) => (
        <div key={p.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 6px 0' }}>{p.title}</h3>
              <div style={{ fontSize: 13, color: '#374151' }}>
                {p.material} ({p.unit}) · {new Date(p.deadline).toLocaleDateString('uz-UZ')}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
              <select value={p.status} onChange={(e) => changeStatus.mutate({ id: p.id, status: e.target.value })} style={{ ...INPUT, width: 'auto' }}>
                {['COLLECTING', 'TENDERING', 'AWARDED', 'COMPLETED', 'CANCELLED'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button
                onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                style={{ ...BTN, padding: '4px 10px' }}
              >
                {expanded === p.id ? 'Yopish' : '💼 Taklif qo\'shish'}
              </button>
            </div>
          </div>
          {expanded === p.id && (
            <OfferForm
              unit={p.unit}
              offer={offer}
              setOffer={setOffer}
              onSubmit={async () => {
                try {
                  await adminApi.post(`/api/admin/procurement/${p.id}/offers`, {
                    supplierName: offer.supplierName,
                    supplierPhone: offer.supplierPhone || undefined,
                    pricePerUnit: offer.pricePerUnit,
                    totalQuantity: parseFloat(offer.totalQuantity),
                    deliveryDays: parseInt(offer.deliveryDays),
                    notes: offer.notes || undefined,
                  });
                  setOffer({ supplierName: '', supplierPhone: '', pricePerUnit: '', totalQuantity: '', deliveryDays: '7', notes: '' });
                  alert("Taklif qo'shildi");
                } catch (e) {
                  alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato');
                }
              }}
            />
          )}
          <OffersList requestId={p.id} unit={p.unit} />
        </div>
      ))}
    </div>
  );
}

function OfferForm({ unit, offer, setOffer, onSubmit }: { unit: string; offer: { supplierName: string; supplierPhone: string; pricePerUnit: string; totalQuantity: string; deliveryDays: string; notes: string; }; setOffer: (v: { supplierName: string; supplierPhone: string; pricePerUnit: string; totalQuantity: string; deliveryDays: string; notes: string; }) => void; onSubmit: () => void; }) {
  return (
    <div style={{ marginTop: 12, padding: 12, background: '#F9FAFB', borderRadius: 8, display: 'grid', gap: 8 }}>
      <input style={INPUT} placeholder="Yetkazuvchi nomi" value={offer.supplierName} onChange={(e) => setOffer({ ...offer, supplierName: e.target.value })} />
      <div style={{ display: 'flex', gap: 8 }}>
        <input style={INPUT} placeholder={`Narx (so'm / ${unit})`} value={offer.pricePerUnit} onChange={(e) => setOffer({ ...offer, pricePerUnit: e.target.value })} />
        <input style={INPUT} type="number" placeholder="Jami hajm" value={offer.totalQuantity} onChange={(e) => setOffer({ ...offer, totalQuantity: e.target.value })} />
        <input style={INPUT} type="number" placeholder="Yetkazib (kun)" value={offer.deliveryDays} onChange={(e) => setOffer({ ...offer, deliveryDays: e.target.value })} />
      </div>
      <input style={INPUT} placeholder="Telefon (ixtiyoriy)" value={offer.supplierPhone} onChange={(e) => setOffer({ ...offer, supplierPhone: e.target.value })} />
      <input style={INPUT} placeholder="Izoh" value={offer.notes} onChange={(e) => setOffer({ ...offer, notes: e.target.value })} />
      <button onClick={onSubmit} style={BTN}>Saqlash</button>
    </div>
  );
}

function OffersList({ requestId, unit }: { requestId: string; unit: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['proc-detail', requestId],
    queryFn: async () => (await api.get<{ offers: Offer[] }>(`/api/procurement/${requestId}`)).data,
  });
  const select = useMutation({
    mutationFn: async (offerId: string) => (await adminApi.post(`/api/admin/procurement/offers/${offerId}/select`, {})).data,
    onSuccess: () => qc.invalidateQueries(),
  });
  if (!data || data.offers.length === 0) return null;
  const sorted = [...data.offers].sort((a, b) => Number(BigInt(a.pricePerUnit) - BigInt(b.pricePerUnit)));
  return (
    <div style={{ marginTop: 12 }}>
      {sorted.map((o, i) => (
        <div key={o.id} style={{ padding: 8, borderTop: '1px solid #F3F4F6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
          <div>
            {i + 1}. <b>{o.supplierName}</b> · {BigInt(o.pricePerUnit).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm/{unit} · {o.deliveryDays} kun
            {o.isSelected && <span style={{ marginLeft: 8, color: '#16A34A', fontWeight: 'bold' }}>✓ TANLANGAN</span>}
          </div>
          {!o.isSelected && <button onClick={() => select.mutate(o.id)} style={{ ...BTN, padding: '4px 10px', background: '#16A34A' }}>Tanlash</button>}
        </div>
      ))}
    </div>
  );
}
