import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Procurement {
  id: string;
  title: string;
  material: string;
  unit: string;
  minQuantity: number;
  deadline: string;
  status: string;
  notes?: string | null;
}

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff', cursor: 'pointer' };
const STATUS_COLOR: Record<string, string> = {
  COLLECTING: '#16A34A', TENDERING: '#D97706', AWARDED: '#7C3AED', COMPLETED: '#0F766E', CANCELLED: '#6B7280',
};

export function Procurements() {
  const [status, setStatus] = useState<string>('');
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['procurements', status],
    queryFn: async () => {
      const p = status ? `?status=${status}` : '';
      return (await api.get<{ count: number; items: Procurement[] }>(`/api/procurement${p}`)).data;
    },
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛒 Ulgurji xaridlar</h2>
        <Link to="/" style={{ display: 'inline-block', padding: '6px 14px', background: '#374151', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>← Bosh sahifa</Link>
      </div>

      <select style={{ marginBottom: 16, padding: '8px 12px', border: '1px solid #D1D5DB', borderRadius: 6 }} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">Barchasi</option>
        <option value="COLLECTING">Yig'ilmoqda</option>
        <option value="TENDERING">Tanlovda</option>
        <option value="AWARDED">Tanlangan</option>
        <option value="COMPLETED">Yakunlangan</option>
      </select>

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Xaridlar yo'q.</div>}

      {data?.items.map((p) => (
        <div key={p.id} style={CARD} onClick={() => navigate(`/procurement/${p.id}`)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: '0 0 6px 0' }}>{p.title}</h3>
              <div style={{ fontSize: 13, color: '#374151' }}>
                Material: <b>{p.material}</b> ({p.unit}) · Min: {p.minQuantity}
              </div>
              <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                Muddat: {new Date(p.deadline).toLocaleDateString('uz-UZ')}
              </div>
            </div>
            <span style={{ padding: '4px 10px', background: STATUS_COLOR[p.status] ?? '#999', color: '#fff', borderRadius: 12, fontSize: 12, fontWeight: 'bold' }}>{p.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
