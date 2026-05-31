import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Order { id: string; memberId: string; quantity: number; memberName?: string; confirmedAt?: string | null; }
interface Offer { id: string; supplierName: string; supplierPhone?: string | null; pricePerUnit: string; totalQuantity: number; deliveryDays: number; isSelected: boolean; notes?: string | null; }
interface Detail {
  request: { id: string; title: string; material: string; unit: string; minQuantity: number; deadline: string; status: string; notes?: string | null; };
  orders: Order[];
  offers: Offer[];
  totalRequested: number;
}

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6 };

function fmt(amount: string): string {
  return BigInt(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function ProcurementDetail() {
  const { id } = useParams<{ id: string }>();
  const { member } = useAuth();
  const qc = useQueryClient();
  const [quantity, setQuantity] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['proc', id],
    queryFn: async () => (await api.get<Detail>(`/api/procurement/${id}`)).data,
    enabled: !!id,
  });

  const join = useMutation({
    mutationFn: async (q: number) => (await api.post(`/api/procurement/${id}/join`, { quantity: q })).data,
    onSuccess: () => {
      setQuantity('');
      setErr(null);
      qc.invalidateQueries({ queryKey: ['proc', id] });
    },
    onError: (e) => setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (isLoading || !data) return <div style={BOX}>Yuklanmoqda…</div>;

  const myOrder = data.orders.find((o) => o.memberId === member?.id);
  const sortedOffers = [...data.offers].sort((a, b) => Number(BigInt(a.pricePerUnit) - BigInt(b.pricePerUnit)));

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Link to="/procurement" style={{ color: '#374151', textDecoration: 'none' }}>← Xaridlar</Link>
        <span style={{ padding: '4px 10px', background: '#1E5FA8', color: '#fff', borderRadius: 12, fontSize: 12, fontWeight: 'bold' }}>{data.request.status}</span>
      </div>
      <h2 style={{ color: '#122A4A', margin: '0 0 8px 0' }}>{data.request.title}</h2>
      <div style={{ color: '#374151', marginBottom: 16 }}>
        Material: <b>{data.request.material}</b> · O'lchov: {data.request.unit} · Min: {data.request.minQuantity}
      </div>
      <div style={{ color: '#6B7280', fontSize: 13, marginBottom: 16 }}>
        Muddat: {new Date(data.request.deadline).toLocaleDateString('uz-UZ')} · Yig'ilgan: <b>{data.totalRequested}</b> · A'zo qo'shilgan: {data.orders.length}
      </div>
      {data.request.notes && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>{data.request.notes}</div>
      )}

      {member && data.request.status === 'COLLECTING' && (
        <div style={{ ...CARD, background: '#ECFDF5', borderColor: '#16A34A' }}>
          <h3 style={{ margin: '0 0 10px 0' }}>{myOrder ? 'Qo\'shilgansiz' : 'Xaridga qo\'shiling'}</h3>
          {myOrder && <div style={{ marginBottom: 10 }}>Joriy miqdor: <b>{myOrder.quantity}</b> {data.request.unit}</div>}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input style={INPUT} type="number" placeholder="Miqdor" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            <button onClick={() => join.mutate(parseFloat(quantity))} disabled={join.isPending || !quantity} style={BTN}>
              {myOrder ? "Miqdorni yangilash" : "Qo'shilish"}
            </button>
          </div>
          {err && <div style={{ color: '#B91C1C', marginTop: 8 }}>{err}</div>}
        </div>
      )}

      <h3>👥 A'zolar ({data.orders.length})</h3>
      {data.orders.length === 0 && <div style={{ color: '#6B7280' }}>Hali a'zo qo'shilmagan.</div>}
      {data.orders.map((o) => (
        <div key={o.id} style={{ ...CARD, padding: 10, fontSize: 13 }}>
          <b>{o.memberName ?? '—'}</b> · {o.quantity} {data.request.unit}
          {o.confirmedAt && <span style={{ marginLeft: 8, color: '#16A34A', fontSize: 12 }}>✓ tasdiqlangan</span>}
        </div>
      ))}

      <h3 style={{ marginTop: 24 }}>💼 Yetkazuvchi takliflari ({data.offers.length})</h3>
      {data.offers.length === 0 && <div style={{ color: '#6B7280' }}>Hali taklif yo'q.</div>}
      {sortedOffers.map((o, i) => (
        <div key={o.id} style={{ ...CARD, borderColor: o.isSelected ? '#16A34A' : '#E5E7EB' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <b>{i + 1}. {o.supplierName}</b>
              {o.isSelected && <span style={{ marginLeft: 8, padding: '2px 8px', background: '#16A34A', color: '#fff', borderRadius: 4, fontSize: 11 }}>TANLANGAN</span>}
              <div style={{ fontSize: 13, marginTop: 4 }}>
                Narx: <b>{fmt(o.pricePerUnit)} so'm</b> / {data.request.unit}
              </div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>
                Hajm: {o.totalQuantity} · Yetkazib: {o.deliveryDays} kun
                {o.supplierPhone && ` · ${o.supplierPhone}`}
              </div>
              {o.notes && <div style={{ fontSize: 12, color: '#374151', marginTop: 4 }}>{o.notes}</div>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
