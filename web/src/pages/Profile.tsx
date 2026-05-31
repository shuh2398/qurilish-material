import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api';
import { useAuth, type Member } from '../auth';

const BOX: React.CSSProperties = {
  maxWidth: 720,
  margin: '40px auto',
  padding: 24,
  fontFamily: 'system-ui, sans-serif',
};
const INPUT: React.CSSProperties = {
  padding: '8px 12px',
  fontSize: 14,
  border: '1px solid #D1D5DB',
  borderRadius: 6,
  width: '100%',
  boxSizing: 'border-box',
};
const BTN: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: 14,
  background: '#1E5FA8',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};

interface EditForm {
  phone: string;
  directorName: string;
  products: string;
  companyName: string;
}

export function Profile() {
  const { member, loading, logout, setMember } = useAuth();
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState<EditForm>({
    phone: '',
    directorName: '',
    products: '',
    companyName: '',
  });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!member) return <Navigate to="/login" replace />;

  function startEdit() {
    setForm({
      phone: member!.phone,
      directorName: member!.directorName ?? '',
      products: member!.products.join(', '),
      companyName: member!.companyName,
    });
    setEdit(true);
    setErr(null);
  }

  async function save() {
    setBusy(true);
    setErr(null);
    try {
      const products = form.products.split(',').map((s) => s.trim()).filter(Boolean);
      const { data } = await api.patch<{ member: Member }>('/api/auth/me', {
        phone: form.phone,
        directorName: form.directorName || null,
        products,
        companyName: form.companyName,
      });
      setMember(data.member);
      setEdit(false);
    } catch (e) {
      setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>Profil</h2>
        <div>
          {!edit && (
            <button onClick={startEdit} style={{ ...BTN, marginRight: 8 }}>
              ✎ Tahrirlash
            </button>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            style={{ ...BTN, background: 'transparent', color: '#C0392B', border: '1px solid #C0392B' }}
          >
            Chiqish
          </button>
        </div>
      </div>

      <div style={{ marginTop: 24, padding: 20, background: '#F2F5FA', borderRadius: 10 }}>
        {edit ? (
          <div style={{ display: 'grid', gap: 12 }}>
            <Row label="Korxona nomi">
              <input style={INPUT} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </Row>
            <Row label="Telefon">
              <input style={INPUT} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Row>
            <Row label="Rahbar F.I.O.">
              <input style={INPUT} value={form.directorName} onChange={(e) => setForm({ ...form, directorName: e.target.value })} />
            </Row>
            <Row label="Mahsulot (vergul bilan)">
              <input style={INPUT} value={form.products} onChange={(e) => setForm({ ...form, products: e.target.value })} />
            </Row>
            <Row label="INN">
              <div style={{ padding: '8px 0', color: '#6B7280' }}>{member.inn} (o'zgartirilmaydi)</div>
            </Row>
            <Row label="Tuman">
              <div style={{ padding: '8px 0', color: '#6B7280' }}>{member.district} (admin orqali)</div>
            </Row>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={save} disabled={busy} style={BTN}>
                {busy ? 'Saqlanmoqda…' : 'Saqlash'}
              </button>
              <button
                onClick={() => setEdit(false)}
                style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}
              >
                Bekor
              </button>
            </div>
            {err && <div style={{ color: '#B91C1C' }}>{err}</div>}
          </div>
        ) : (
          <>
            <h3 style={{ marginTop: 0, color: '#1E5FA8' }}>{member.companyName}</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {(
                  [
                    ['INN', member.inn],
                    ['Tuman', member.district],
                    ['Telefon', member.phone],
                    ['Mahsulot', member.products.join(', ') || '—'],
                    ['Toifa', member.type],
                    ['Holat', member.status],
                    ['Rahbar', member.directorName || '—'],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: '8px 0', color: '#6B7280', width: 120 }}>{k}:</td>
                    <td style={{ padding: '8px 0', color: '#111827' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center', gap: 12 }}>
      <div style={{ color: '#6B7280' }}>{label}:</div>
      <div>{children}</div>
    </div>
  );
}

