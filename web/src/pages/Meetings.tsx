import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Meeting {
  id: string;
  type: string;
  title: string;
  scheduledAt: string;
  status: string;
  agenda?: string | null;
}

const PAGE: React.CSSProperties = {
  maxWidth: 960,
  margin: '24px auto',
  padding: 16,
  fontFamily: 'system-ui, sans-serif',
};

export function Meetings() {
  const { data, isLoading } = useQuery({
    queryKey: ['meetings'],
    queryFn: async () => (await api.get<{ items: Meeting[] }>('/api/meetings')).data,
  });

  return (
    <div style={PAGE}>
      <h2 style={{ color: '#122A4A' }}>Yig'ilishlar</h2>
      {isLoading && <div>Yuklanmoqda…</div>}
      {data && (
        <div style={{ display: 'grid', gap: 12 }}>
          {data.items.map((m) => (
            <Link
              key={m.id}
              to={`/meetings/${m.id}`}
              style={{
                display: 'block',
                padding: 16,
                border: '1px solid #E5E7EB',
                borderRadius: 10,
                background: '#fff',
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, color: '#1E5FA8' }}>{m.title}</h3>
                <span style={{ fontSize: 13, color: '#6B7280' }}>{m.status}</span>
              </div>
              <div style={{ marginTop: 6, color: '#6B7280', fontSize: 14 }}>
                {m.type} · {new Date(m.scheduledAt).toLocaleString('uz-UZ')}
              </div>
              {m.agenda && <div style={{ marginTop: 6, fontSize: 14 }}>{m.agenda}</div>}
            </Link>
          ))}
          {data.items.length === 0 && <div>Hozircha yig'ilishlar yo'q</div>}
        </div>
      )}
    </div>
  );
}
