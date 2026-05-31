import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

const BOX: React.CSSProperties = {
  maxWidth: 420,
  margin: '60px auto',
  padding: 24,
  border: '1px solid #E5E7EB',
  borderRadius: 12,
  background: '#fff',
  fontFamily: 'system-ui, sans-serif',
};
const INPUT: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  fontSize: 16,
  border: '1px solid #D1D5DB',
  borderRadius: 8,
  marginBottom: 12,
  boxSizing: 'border-box',
};
const BTN: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  fontSize: 16,
  background: '#122A4A',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
};

export function AdminLogin() {
  const { login } = useAdmin();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const { data } = await adminApi.post('/api/auth/admin-login', { username, password });
      login(data.token, data.username);
      navigate('/admin');
    } catch (e) {
      setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={BOX}>
      <h2 style={{ color: '#122A4A', marginTop: 0 }}>Admin panel — kirish</h2>
      <form onSubmit={submit}>
        <label style={{ display: 'block', marginBottom: 6, color: '#374151' }}>Login</label>
        <input style={INPUT} value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        <label style={{ display: 'block', marginBottom: 6, color: '#374151' }}>Parol</label>
        <input style={INPUT} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button style={BTN} disabled={busy}>{busy ? 'Tekshirilmoqda…' : 'Kirish'}</button>
      </form>
      {err && (
        <div style={{ marginTop: 14, padding: 10, background: '#FEE2E2', color: '#B91C1C', borderRadius: 6 }}>
          {err}
        </div>
      )}
    </div>
  );
}
