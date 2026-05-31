import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../auth';

interface Health {
  status: string;
  env: string;
  timestamp: string;
}

const BOX: React.CSSProperties = {
  maxWidth: 720,
  margin: '40px auto',
  padding: 24,
  fontFamily: 'system-ui, sans-serif',
};

const CTA: React.CSSProperties = {
  display: 'inline-block',
  padding: '12px 22px',
  background: '#1E5FA8',
  color: '#fff',
  textDecoration: 'none',
  borderRadius: 8,
};

export function Home() {
  const { member } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get<Health>('/health')).data,
  });

  return (
    <div style={BOX}>
      <h1 style={{ color: '#122A4A' }}>QQMIQ — A'zolar portali</h1>
      <p style={{ color: '#555' }}>
        Qashqadaryo qurilish materiallari ishlab chiqaruvchilari uyushmasi
      </p>

      <div
        style={{
          marginTop: 24,
          padding: 16,
          borderRadius: 8,
          background: '#F2F5FA',
          borderLeft: '6px solid #1E5FA8',
        }}
      >
        <strong>Backend holati (/health):</strong>
        {isLoading && <div>Yuklanmoqda…</div>}
        {isError && <div style={{ color: '#C0392B' }}>Serverga ulanib bo'lmadi</div>}
        {data && (
          <ul>
            <li>Status: {data.status}</li>
            <li>Muhit: {data.env}</li>
            <li>Vaqt: {data.timestamp}</li>
          </ul>
        )}
      </div>

      <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {member ? (
          <Link to="/profile" style={CTA}>
            Profilim — {member.companyName}
          </Link>
        ) : (
          <Link to="/login" style={CTA}>
            Kirish
          </Link>
        )}
        <Link to="/meetings" style={{ ...CTA, background: '#374151' }}>
          📋 Yig'ilishlar
        </Link>
        <Link to="/issues" style={{ ...CTA, background: '#EA580C' }}>
          📣 Muammolar
        </Link>
        {member && (
          <Link to="/dues" style={{ ...CTA, background: '#16A34A' }}>
            💳 Badalim
          </Link>
        )}
        {member && (
          <Link to="/certifications" style={{ ...CTA, background: '#7C3AED' }}>
            📜 Sertifikatlarim
          </Link>
        )}
        <Link to="/procurement" style={{ ...CTA, background: '#0EA5E9' }}>
          🛒 Xaridlar
        </Link>
        <Link to="/projects" style={{ ...CTA, background: '#DB2777' }}>
          🏗 Mega loyihalar
        </Link>
        <Link to="/catalog" style={{ ...CTA, background: '#0891B2' }}>
          📦 Katalog
        </Link>
        <Link to="/export" style={{ ...CTA, background: '#059669' }}>
          🚚 Eksport
        </Link>
        <Link to="/finance" style={{ ...CTA, background: '#0F766E' }}>
          💰 Moliya
        </Link>
        <Link to="/trainings" style={{ ...CTA, background: '#BE185D' }}>
          🎓 Kurslar
        </Link>
        {member && (
          <Link to="/my-products" style={{ ...CTA, background: '#8B5CF6' }}>
            🏭 Mahsulotlarim
          </Link>
        )}
        <Link to="/admin/login" style={{ ...CTA, background: '#122A4A' }}>
          🔐 Admin panel
        </Link>
      </div>
    </div>
  );
}
