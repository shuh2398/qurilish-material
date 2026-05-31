import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

interface Expense {
  id: string; category: string; title: string; amount: string; direction: 'INCOME' | 'OUTCOME';
  source?: string | null; documentUrl?: string | null; spentAt: string;
}

interface Summary {
  totalIncome: string; totalOutcome: string; balance: string;
  byCategory: { category: string; direction: string; amount: string }[];
}

const BOX: React.CSSProperties = { maxWidth: 1000, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' };

function fmt(s: string): string {
  return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function Finance() {
  const { data: summary } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: async () => (await api.get<Summary>('/api/finance/summary')).data,
  });
  const { data: list } = useQuery({
    queryKey: ['finance-list'],
    queryFn: async () => (await api.get<{ items: Expense[] }>('/api/finance/expenses')).data,
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>💰 Moliya — ommaviy shaffoflik</h2>
        <Link to="/" style={{ padding: '6px 14px', background: '#374151', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>← Bosh sahifa</Link>
      </div>
      <p style={{ color: '#6B7280', marginBottom: 20 }}>Uyushmaning barcha kirim/chiqim hisobotlari ochiq ko'rinadi.</p>

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          <Stat label="Kirim" value={fmt(summary.totalIncome)} color="#16A34A" />
          <Stat label="Chiqim" value={fmt(summary.totalOutcome)} color="#DC2626" />
          <Stat label="Balans" value={fmt(summary.balance)} color={BigInt(summary.balance) >= 0n ? '#1E5FA8' : '#DC2626'} />
        </div>
      )}

      {summary && summary.byCategory.length > 0 && (
        <div style={{ ...CARD, marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Kategoriya kesimida</h3>
          <table style={{ width: '100%', fontSize: 13 }}>
            <thead><tr style={{ background: '#F3F4F6' }}><th style={{ padding: 6, textAlign: 'left' }}>Kategoriya</th><th style={{ padding: 6 }}>Yo'nalish</th><th style={{ padding: 6, textAlign: 'right' }}>Summa</th></tr></thead>
            <tbody>
              {summary.byCategory.map((b, i) => (
                <tr key={i} style={{ borderTop: '1px solid #F3F4F6' }}>
                  <td style={{ padding: 6 }}>{b.category}</td>
                  <td style={{ padding: 6, color: b.direction === 'INCOME' ? '#16A34A' : '#DC2626' }}>{b.direction}</td>
                  <td style={{ padding: 6, textAlign: 'right' }}>{fmt(b.amount)} so'm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3>Tranzaktsiyalar</h3>
      <div style={CARD}>
        {!list?.items?.length && <div style={{ color: '#6B7280', textAlign: 'center', padding: 20 }}>Tranzaktsiyalar yo'q.</div>}
        {list?.items.map((e) => (
          <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid #F3F4F6', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 'bold' }}>{e.title}</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>{e.category} · {new Date(e.spentAt).toLocaleDateString('uz-UZ')}{e.source && ` · ${e.source}`}</div>
              {e.documentUrl && <a href={e.documentUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>📎 Hujjat</a>}
            </div>
            <div style={{ color: e.direction === 'INCOME' ? '#16A34A' : '#DC2626', fontWeight: 'bold', fontSize: 16 }}>
              {e.direction === 'INCOME' ? '+' : '−'} {fmt(e.amount)} so'm
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ ...CARD }}>
      <div style={{ fontSize: 12, color: '#6B7280' }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 'bold', color }}>{value} so'm</div>
    </div>
  );
}
