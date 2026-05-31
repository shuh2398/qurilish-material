import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Product {
  id: string; name: string; category: string; unit: string; capacity?: number | null;
  priceFrom?: string | null; certified: boolean; inStock: boolean; photoUrl?: string | null;
  memberName?: string; memberDistrict?: string;
}

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const GRID: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' };

function fmt(s?: string | null): string {
  if (!s) return '—';
  return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function Catalog() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['catalog', q, cat],
    queryFn: async () => {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      if (cat) p.set('category', cat);
      p.set('inStockOnly', '1');
      return (await api.get<{ count: number; items: Product[] }>(`/api/products?${p}`)).data;
    },
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>📦 Mahsulot katalogi</h2>
        <Link to="/" style={{ padding: '6px 14px', background: '#374151', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>← Bosh sahifa</Link>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input style={{ flex: 1, padding: '8px 12px', border: '1px solid #D1D5DB', borderRadius: 6 }} placeholder="Qidiruv (nom yoki kategoriya)" value={q} onChange={(e) => setQ(e.target.value)} />
        <select style={{ padding: '8px 12px', border: '1px solid #D1D5DB', borderRadius: 6 }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Barcha kategoriyalar</option>
          <option value="Sement">Sement</option>
          <option value="Beton">Beton</option>
          <option value="G'isht">G'isht</option>
          <option value="Tosh">Tosh</option>
          <option value="Alyumin">Alyumin</option>
          <option value="Plastmassa">Plastmassa</option>
        </select>
      </div>

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Mahsulotlar yo'q.</div>}

      <div style={GRID}>
        {data?.items.map((p) => (
          <div key={p.id} style={CARD}>
            {p.photoUrl && (
              <img src={p.photoUrl} alt={p.name} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }} />
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{p.name}</h3>
              {p.certified && <span title="Sertifikatlangan" style={{ fontSize: 12, padding: '2px 6px', background: '#16A34A', color: '#fff', borderRadius: 4 }}>✓ Sertifikat</span>}
            </div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{p.category} · {p.unit}</div>
            {p.priceFrom && <div style={{ marginTop: 8, fontSize: 14 }}>Narx: <b>{fmt(p.priceFrom)} so'm</b> / {p.unit}</div>}
            {p.capacity && <div style={{ fontSize: 12, color: '#374151' }}>Quvvat: {p.capacity} {p.unit}/yil</div>}
            <div style={{ marginTop: 8, fontSize: 12, color: '#374151' }}>
              🏭 {p.memberName}
              {p.memberDistrict && <span style={{ color: '#6B7280' }}> · {p.memberDistrict}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
