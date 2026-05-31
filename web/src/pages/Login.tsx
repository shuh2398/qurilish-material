import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api';
import { useAuth, type Member } from '../auth';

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
  background: '#1E5FA8',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
};

function getErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    return e.response?.data?.error ?? e.message;
  }
  return e instanceof Error ? e.message : 'Xato yuz berdi';
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const { data } = await api.post('/api/auth/request-otp', { phone });
      setDevOtp(data.devOtp);
      setStep('otp');
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const { data } = await api.post<{ token: string; member: Member }>(
        '/api/auth/verify-otp',
        { phone, code }
      );
      login(data.token, data.member);
      navigate('/profile');
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={BOX}>
      <h2 style={{ color: '#122A4A', marginTop: 0 }}>QQMIQ — Kirish</h2>
      {step === 'phone' ? (
        <form onSubmit={requestOtp}>
          <label style={{ display: 'block', marginBottom: 6, color: '#374151' }}>Telefon raqami</label>
          <input
            style={INPUT}
            type="tel"
            placeholder="+998 90 441 07 07"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            autoFocus
          />
          <button style={BTN} disabled={busy}>
            {busy ? 'Yuborilmoqda…' : 'Tasdiqlash kodini yuborish'}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp}>
          <div style={{ color: '#374151', marginBottom: 12 }}>
            {phone} ga yuborilgan 6 xonali kodni kiriting:
          </div>
          {devOtp && (
            <div style={{ background: '#FEF3C7', padding: 10, borderRadius: 6, marginBottom: 12, fontSize: 13 }}>
              <b>Dev rejim:</b> kod — <code style={{ fontSize: 16 }}>{devOtp}</code>
            </div>
          )}
          <input
            style={INPUT}
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            autoFocus
          />
          <button style={BTN} disabled={busy}>
            {busy ? 'Tekshirilmoqda…' : 'Kirish'}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep('phone');
              setCode('');
              setErr(null);
            }}
            style={{ ...BTN, background: 'transparent', color: '#1E5FA8', marginTop: 8 }}
          >
            ← Boshqa raqam
          </button>
        </form>
      )}
      {err && (
        <div style={{ marginTop: 14, padding: 10, background: '#FEE2E2', color: '#B91C1C', borderRadius: 6 }}>
          {err}
        </div>
      )}
    </div>
  );
}
