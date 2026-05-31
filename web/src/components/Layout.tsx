import { Link, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../auth';
import { useAdmin } from '../admin';

const COLORS = {
  primary: '#1E5FA8',
  dark: '#122A4A',
  bg: '#F8FAFC',
  border: '#E5E7EB',
};

const HEADER: React.CSSProperties = {
  background: COLORS.dark,
  color: '#fff',
  padding: '12px 20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 12,
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
};
const NAV: React.CSSProperties = {
  background: '#fff',
  borderBottom: `1px solid ${COLORS.border}`,
  padding: '8px 20px',
  display: 'flex',
  gap: 4,
  flexWrap: 'wrap',
  overflowX: 'auto',
};
const LINK: React.CSSProperties = {
  padding: '6px 12px',
  color: '#374151',
  textDecoration: 'none',
  borderRadius: 6,
  fontSize: 13,
  whiteSpace: 'nowrap',
};
const LINK_ACTIVE: React.CSSProperties = {
  ...LINK,
  background: COLORS.primary,
  color: '#fff',
  fontWeight: 'bold',
};
const FOOTER: React.CSSProperties = {
  background: '#fff',
  borderTop: `1px solid ${COLORS.border}`,
  padding: '16px 20px',
  textAlign: 'center',
  color: '#6B7280',
  fontSize: 12,
  marginTop: 40,
};

const MEMBER_LINKS = [
  { to: '/', label: 'Bosh' },
  { to: '/catalog', label: '📦 Katalog' },
  { to: '/meetings', label: '📋 Yig\'ilishlar' },
  { to: '/issues', label: '📣 Muammolar' },
  { to: '/procurement', label: '🛒 Xaridlar' },
  { to: '/projects', label: '🏗 Loyihalar' },
  { to: '/trainings', label: '🎓 Kurslar' },
  { to: '/finance', label: '💰 Moliya' },
  { to: '/export', label: '🚚 Eksport' },
  { to: '/services', label: '🤝 Xizmatlar' },
];

const AUTHED_LINKS = [
  { to: '/dues', label: '💳 Badalim' },
  { to: '/certifications', label: '📜 Sertifikatlarim' },
  { to: '/my-products', label: '🏭 Mahsulotlarim' },
  { to: '/profile', label: '👤 Profil' },
];

const ADMIN_LINKS = [
  { to: '/admin', label: '🛡 Dashboard' },
  { to: '/admin/services', label: '🤝 Xizmatlar' },
  { to: '/admin/members', label: 'A\'zolar' },
  { to: '/admin/dues', label: 'Badallar' },
  { to: '/admin/meetings', label: 'Yig\'ilishlar' },
  { to: '/admin/issues', label: 'Muammolar' },
  { to: '/admin/procurement', label: 'Xaridlar' },
  { to: '/admin/projects', label: 'Loyihalar' },
  { to: '/admin/certifications', label: 'Sertifikatlar' },
  { to: '/admin/finance', label: 'Moliya' },
  { to: '/admin/trainings', label: 'Kurslar' },
  { to: '/admin/marketing', label: 'Marketing' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { member, logout } = useAuth();
  const { admin, logout: adminLogout } = useAdmin();
  const loc = useLocation();
  const isAdminArea = loc.pathname.startsWith('/admin');
  const links = isAdminArea && admin ? ADMIN_LINKS : [...MEMBER_LINKS, ...(member ? AUTHED_LINKS : [])];

  return (
    <div style={{ background: COLORS.bg, minHeight: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <header style={HEADER}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🏢</span>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: 16 }}>QQMIQ</div>
            <div style={{ fontSize: 11, opacity: 0.8 }}>Qashqadaryo qurilish materiallari uyushmasi</div>
          </div>
        </Link>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {member && !isAdminArea && (
            <>
              <span style={{ fontSize: 13, opacity: 0.85 }}>{member.companyName}</span>
              <button onClick={logout} style={{ padding: '4px 10px', background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>Chiqish</button>
            </>
          )}
          {admin && isAdminArea && (
            <>
              <span style={{ fontSize: 13, opacity: 0.85 }}>🛡 {admin.username}</span>
              <button onClick={adminLogout} style={{ padding: '4px 10px', background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>Chiqish</button>
            </>
          )}
          {!member && !isAdminArea && (
            <Link to="/login" style={{ padding: '4px 12px', background: COLORS.primary, color: '#fff', textDecoration: 'none', borderRadius: 4, fontSize: 12 }}>Kirish</Link>
          )}
          {!isAdminArea && (
            <Link to="/admin/login" style={{ padding: '4px 10px', background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, fontSize: 12, textDecoration: 'none' }}>🔐 Admin</Link>
          )}
        </div>
      </header>

      <nav style={NAV}>
        {links.map((l) => {
          const active = loc.pathname === l.to || (l.to !== '/' && loc.pathname.startsWith(l.to));
          return (
            <Link key={l.to} to={l.to} style={active ? LINK_ACTIVE : LINK}>{l.label}</Link>
          );
        })}
      </nav>

      <main>{children}</main>

      <footer style={FOOTER}>
        © {new Date().getFullYear()} QQMIQ — Qashqadaryo qurilish materiallari ishlab chiqaruvchilari uyushmasi
      </footer>
    </div>
  );
}
