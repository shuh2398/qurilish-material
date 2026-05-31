import { Navigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Due {
  id: string;
  year: number;
  amount: string; // BigInt JSON
  status: string;
  dueDate: string;
  paidAt: string | null;
}

const STATUS_COLOR: Record<string, string> = {
  PENDING: '#D97706',
  PAID: '#16A34A',
  OVERDUE: '#DC2626',
  WAIVED: '#6B7280',
};

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' };
const BTN: React.CSSProperties = { padding: '10px 18px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

function fmtSom(amount: string): string {
  return BigInt(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

export function Dues() {
  const { member, loading } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my-dues'],
    queryFn: async () => (await api.get<{ count: number; items: Due[] }>('/api/dues/me')).data,
    enabled: !!member,
  });

  const initiate = useMutation({
    mutationFn: async (dueId: string) =>
      (await api.post<{ redirectUrl: string; paymentId: string }>('/api/dues/initiate', { dueId })).data,
    onSuccess: (r) => {
      // Yangi tabda dev-confirm sahifasini ochib qo'yamiz
      window.open(r.redirectUrl, '_blank');
      setTimeout(() => refetch(), 1500);
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!member) return <Navigate to="/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>💳 Badalim</h2>
        <Link to="/" style={{ ...BTN, textDecoration: 'none', background: '#374151', padding: '6px 14px' }}>← Bosh sahifa</Link>
      </div>
      <p style={{ color: '#6B7280', marginBottom: 20 }}>
        Korxona: <b>{member.companyName}</b> · Toifa: {member.type}
      </p>

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && (
        <div style={{ color: '#6B7280' }}>Hali badal yaratilmagan. Admin yillik badallarni yaratganidan keyin shu yerda ko'rinadi.</div>
      )}

      {data?.items.map((d) => (
        <div key={d.id} style={CARD}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 'bold' }}>{d.year}-yil</div>
            <div style={{ color: '#374151', fontSize: 18 }}>{fmtSom(d.amount)}</div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
              Muddat: {new Date(d.dueDate).toLocaleDateString('uz-UZ')}
              {d.paidAt && ` · To'langan: ${new Date(d.paidAt).toLocaleDateString('uz-UZ')}`}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{
              padding: '4px 12px',
              borderRadius: 16,
              background: STATUS_COLOR[d.status] ?? '#999',
              color: '#fff',
              fontSize: 13,
              fontWeight: 'bold',
            }}>
              {d.status}
            </span>
            {(d.status === 'PENDING' || d.status === 'OVERDUE') && (
              <button onClick={() => initiate.mutate(d.id)} disabled={initiate.isPending} style={BTN}>
                {initiate.isPending ? "Yuklanmoqda…" : "💳 Onlayn to'lash"}
              </button>
            )}
          </div>
        </div>
      ))}

      <div style={{ marginTop: 24, padding: 12, background: '#FEF3C7', borderRadius: 8, fontSize: 13 }}>
        ⚠️ <b>Dev rejim:</b> "Onlayn to'lash" tugmasi yangi tabda dev-confirm sahifasini ochadi.
        Production'da bu Payme/Click to'lov sahifasiga yo'naltiradi.
      </div>
    </div>
  );
}
