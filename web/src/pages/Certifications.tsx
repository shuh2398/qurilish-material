import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Cert {
  id: string;
  type: string;
  number: string;
  issuedBy: string;
  issuedAt: string;
  expiresAt: string;
  product: string;
  documentUrl?: string | null;
  status: string;
}

const TYPES = ['OZDST', 'GOST', 'CE', 'ISO_9001', 'ISO_14001', 'OTHER'];

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

function daysLeft(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function Certifications() {
  const { member, loading } = useAuth();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: 'OZDST', number: '', issuedBy: '', issuedAt: '', expiresAt: '', product: '', documentUrl: '',
  });
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['my-certs'],
    queryFn: async () => (await api.get<{ count: number; items: Cert[] }>('/api/certifications/me')).data,
    enabled: !!member,
  });

  const create = useMutation({
    mutationFn: async () =>
      (await api.post('/api/certifications', {
        ...form,
        issuedAt: new Date(form.issuedAt).toISOString(),
        expiresAt: new Date(form.expiresAt).toISOString(),
        documentUrl: form.documentUrl || undefined,
      })).data,
    onSuccess: () => {
      setShowForm(false);
      setErr(null);
      setForm({ type: 'OZDST', number: '', issuedBy: '', issuedAt: '', expiresAt: '', product: '', documentUrl: '' });
      qc.invalidateQueries({ queryKey: ['my-certs'] });
    },
    onError: (e) => setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!member) return <Navigate to="/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>📜 Sertifikatlarim</h2>
        <Link to="/" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>← Bosh sahifa</Link>
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={BTN}>+ Yangi sertifikat</button>}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA', marginTop: 12 }}>
          <h3 style={{ marginTop: 0 }}>Sertifikat qo'shish</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={INPUT}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input style={INPUT} placeholder="Sertifikat raqami" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
            </div>
            <input style={INPUT} placeholder="Mahsulot (masalan: Sement M400)" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} />
            <input style={INPUT} placeholder="Bergan tashkilot (masalan: O'zstandart)" value={form.issuedBy} onChange={(e) => setForm({ ...form, issuedBy: e.target.value })} />
            <div style={{ display: 'flex', gap: 10 }}>
              <label style={{ flex: 1 }}>Berilgan: <input type="date" style={INPUT} value={form.issuedAt} onChange={(e) => setForm({ ...form, issuedAt: e.target.value })} /></label>
              <label style={{ flex: 1 }}>Tugaydi: <input type="date" style={INPUT} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></label>
            </div>
            <input style={INPUT} placeholder="Hujjat URL (ixtiyoriy)" value={form.documentUrl} onChange={(e) => setForm({ ...form, documentUrl: e.target.value })} />
            {err && <div style={{ color: '#B91C1C' }}>{err}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>
                {create.isPending ? 'Saqlanmoqda…' : 'Saqlash'}
              </button>
              <button onClick={() => { setShowForm(false); setErr(null); }} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        {isLoading && <div>Yuklanmoqda…</div>}
        {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Sertifikatlar yo'q.</div>}

        {data?.items.map((c) => {
          const dl = daysLeft(c.expiresAt);
          const expiringSoon = dl >= 0 && dl <= 30;
          const expired = dl < 0;
          return (
            <div key={c.id} style={CARD}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ padding: '2px 8px', background: '#1E5FA8', color: '#fff', borderRadius: 4, fontSize: 11 }}>{c.type}</span>
                    <span style={{ fontWeight: 'bold' }}>№ {c.number}</span>
                    <span style={{ padding: '2px 8px', background: c.status === 'ACTIVE' ? '#16A34A' : '#999', color: '#fff', borderRadius: 4, fontSize: 11 }}>{c.status}</span>
                  </div>
                  <div style={{ fontSize: 14, marginTop: 6 }}>{c.product}</div>
                  <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                    Bergan: {c.issuedBy} · {new Date(c.issuedAt).toLocaleDateString('uz-UZ')} → {new Date(c.expiresAt).toLocaleDateString('uz-UZ')}
                  </div>
                  {c.documentUrl && <a href={c.documentUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>📎 Hujjat</a>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: 22, fontWeight: 'bold',
                    color: expired ? '#DC2626' : (expiringSoon ? '#D97706' : '#16A34A'),
                  }}>
                    {expired ? `${-dl} kun ortda` : `${dl} kun`}
                  </div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>{expired ? 'Muddati tugagan' : 'qoldi'}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
