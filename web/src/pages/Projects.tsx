import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Project { id: string; title: string; customer?: string | null; totalValue?: string | null; deadline?: string | null; status: string; }

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff', cursor: 'pointer' };

export function Projects() {
  const nav = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get<{ count: number; items: Project[] }>('/api/projects')).data,
  });
  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🏗 Mega loyihalar</h2>
        <Link to="/" style={{ padding: '6px 14px', background: '#374151', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>← Bosh sahifa</Link>
      </div>
      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Loyihalar yo'q.</div>}
      {data?.items.map((p) => (
        <div key={p.id} style={CARD} onClick={() => nav(`/projects/${p.id}`)}>
          <h3 style={{ margin: '0 0 6px 0' }}>{p.title}</h3>
          <div style={{ fontSize: 13, color: '#374151' }}>
            {p.customer && <>Buyurtmachi: <b>{p.customer}</b> · </>}Holat: {p.status}
            {p.totalValue && <> · Qiymat: {BigInt(p.totalValue).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm</>}
          </div>
          {p.deadline && <div style={{ fontSize: 12, color: '#6B7280' }}>Muddat: {new Date(p.deadline).toLocaleDateString('uz-UZ')}</div>}
        </div>
      ))}
    </div>
  );
}
