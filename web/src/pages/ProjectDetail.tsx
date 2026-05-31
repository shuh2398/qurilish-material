import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Part { id: string; memberId: string; role: string; sharePct?: number | null; amount?: string | null; memberName?: string; }
interface Detail {
  project: { id: string; title: string; customer?: string | null; totalValue?: string | null; deadline?: string | null; status: string; description?: string | null; };
  participants: Part[];
}

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };

function fmt(s: string | null | undefined): string {
  if (!s) return '—';
  return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => (await api.get<Detail>(`/api/projects/${id}`)).data,
    enabled: !!id,
  });

  if (isLoading || !data) return <div style={BOX}>Yuklanmoqda…</div>;
  const totalShare = data.participants.reduce((s, p) => s + (p.sharePct ?? 0), 0);

  return (
    <div style={BOX}>
      <Link to="/projects" style={{ color: '#374151', textDecoration: 'none' }}>← Loyihalar</Link>
      <h2 style={{ color: '#122A4A', margin: '8px 0' }}>{data.project.title}</h2>
      <div style={{ color: '#374151', marginBottom: 16 }}>
        {data.project.customer && <>Buyurtmachi: <b>{data.project.customer}</b> · </>}
        Holat: <b>{data.project.status}</b>
        {data.project.totalValue && <> · Qiymat: <b>{fmt(data.project.totalValue)} so'm</b></>}
      </div>
      {data.project.description && <div style={{ ...CARD, background: '#F2F5FA' }}>{data.project.description}</div>}

      <h3>👥 Ishtirokchilar ({data.participants.length}) · Jami ulush: {totalShare}%</h3>
      {data.participants.length === 0 && <div style={{ color: '#6B7280' }}>Ishtirokchilar yo'q.</div>}
      {data.participants.map((p) => (
        <div key={p.id} style={{ ...CARD, padding: 10, display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <b>{p.memberName ?? '—'}</b> · <i>{p.role}</i>
            {p.amount && <span style={{ marginLeft: 8, fontSize: 13, color: '#6B7280' }}>· {fmt(p.amount)} so'm</span>}
          </div>
          {p.sharePct !== null && p.sharePct !== undefined && <span style={{ fontWeight: 'bold', color: '#1E5FA8' }}>{p.sharePct}%</span>}
        </div>
      ))}
    </div>
  );
}
