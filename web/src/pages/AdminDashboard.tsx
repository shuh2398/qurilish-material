import { Navigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Stats {
  members: { total: number; byStatus: Record<string, number>; byType: Record<string, number>; byDistrict: Record<string, number>; };
  dues: { total: number; paid: number; pending: number; overdue: number; totalPaidAmount: string; };
  issues: { total: number; open: number; escalated: number; };
  meetings: { active: number; };
  procurements: { active: number; };
  finance: { totalIncome: string; totalOutcome: string; balance: string; };
}

const BOX: React.CSSProperties = { maxWidth: 1200, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 20, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' };

function fmt(s: string): string {
  return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function AdminDashboard() {
  const { admin, loading } = useAdmin();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await adminApi.get<Stats>('/api/admin/stats')).data,
    enabled: !!admin,
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (isLoading || !data) return <div style={BOX}>Statistika yuklanmoqda…</div>;

  return (
    <div style={BOX}>
      <h2 style={{ color: '#122A4A', margin: '0 0 24px 0' }}>🛡 Admin dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 24 }}>
        <Stat label="A'zolar" value={data.members.total} subtitle={`Faol: ${data.members.byStatus.ACTIVE ?? 0}`} link="/admin" color="#1E5FA8" />
        <Stat label="Faol yig'ilishlar" value={data.meetings.active} link="/admin/meetings" color="#7C3AED" />
        <Stat label="Ochiq muammolar" value={data.issues.open} subtitle={`Eskalatsiya: ${data.issues.escalated}`} link="/admin/issues" color="#EA580C" />
        <Stat label="Faol xaridlar" value={data.procurements.active} link="/admin/procurement" color="#0EA5E9" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div style={CARD}>
          <h3 style={{ margin: '0 0 12px 0' }}>💳 Badallar</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
            <Mini label="To'langan" value={data.dues.paid} color="#16A34A" />
            <Mini label="Kutmoqda" value={data.dues.pending} color="#D97706" />
            <Mini label="Muddati o'tgan" value={data.dues.overdue} color="#DC2626" />
          </div>
          <div style={{ fontSize: 13, color: '#374151' }}>Jami to'langan: <b>{fmt(data.dues.totalPaidAmount)} so'm</b></div>
          <Link to="/admin/dues" style={{ display: 'inline-block', marginTop: 10, color: '#1E5FA8', fontSize: 13 }}>Batafsil →</Link>
        </div>

        <div style={CARD}>
          <h3 style={{ margin: '0 0 12px 0' }}>💰 Moliya</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <Mini label="Kirim" value={fmt(data.finance.totalIncome)} color="#16A34A" small />
            <Mini label="Chiqim" value={fmt(data.finance.totalOutcome)} color="#DC2626" small />
            <Mini label="Balans" value={fmt(data.finance.balance)} color="#1E5FA8" small />
          </div>
          <Link to="/admin/finance" style={{ display: 'inline-block', marginTop: 10, color: '#1E5FA8', fontSize: 13 }}>Tranzaktsiya yozish →</Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div style={CARD}>
          <h3 style={{ margin: '0 0 12px 0' }}>A'zolik toifasi bo'yicha</h3>
          <Bars data={data.members.byType} colors={{ A: '#1E5FA8', B: '#16A34A', V: '#D97706', K: '#7C3AED', O: '#EA580C' }} />
        </div>
        <div style={CARD}>
          <h3 style={{ margin: '0 0 12px 0' }}>Holat bo'yicha</h3>
          <Bars data={data.members.byStatus} colors={{ ACTIVE: '#16A34A', PENDING: '#D97706', SUSPENDED: '#DC2626', EXPELLED: '#6B7280', WITHDRAWN: '#9CA3AF' }} />
        </div>
      </div>

      <div style={CARD}>
        <h3 style={{ margin: '0 0 12px 0' }}>Tuman bo'yicha taqsimot (top 10)</h3>
        <Bars
          data={Object.fromEntries(Object.entries(data.members.byDistrict).sort((a, b) => b[1] - a[1]).slice(0, 10))}
          colors={{}}
          defaultColor="#1E5FA8"
        />
      </div>
    </div>
  );
}

function Stat({ label, value, subtitle, link, color }: { label: string; value: string | number; subtitle?: string; link: string; color: string }) {
  return (
    <Link to={link} style={{ ...CARD, display: 'block', textDecoration: 'none', color: 'inherit', borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: 12, color: '#6B7280' }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 'bold', color, marginTop: 4 }}>{value}</div>
      {subtitle && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{subtitle}</div>}
    </Link>
  );
}

function Mini({ label, value, color, small }: { label: string; value: string | number; color: string; small?: boolean }) {
  return (
    <div style={{ padding: 8, background: '#F9FAFB', borderRadius: 6 }}>
      <div style={{ fontSize: 11, color: '#6B7280' }}>{label}</div>
      <div style={{ fontSize: small ? 13 : 20, fontWeight: 'bold', color }}>{value}</div>
    </div>
  );
}

function Bars({ data, colors, defaultColor = '#1E5FA8' }: { data: Record<string, number>; colors: Record<string, string>; defaultColor?: string }) {
  const max = Math.max(...Object.values(data), 1);
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      {Object.entries(data).map(([k, v]) => (
        <div key={k} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 40px', gap: 8, alignItems: 'center', fontSize: 13 }}>
          <div style={{ color: '#374151' }}>{k}</div>
          <div style={{ background: '#F3F4F6', borderRadius: 4, overflow: 'hidden', height: 18 }}>
            <div style={{ width: `${(v / max) * 100}%`, background: colors[k] ?? defaultColor, height: '100%' }} />
          </div>
          <div style={{ textAlign: 'right', color: '#374151', fontWeight: 'bold' }}>{v}</div>
        </div>
      ))}
    </div>
  );
}
