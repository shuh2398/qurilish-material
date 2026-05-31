import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Meeting {
  id: string;
  type: string;
  title: string;
  scheduledAt: string;
  status: string;
}

const PAGE: React.CSSProperties = {
  maxWidth: 1100,
  margin: '24px auto',
  padding: 16,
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
  padding: '8px 14px',
  fontSize: 14,
  background: '#1E5FA8',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};

export function AdminMeetings() {
  const { admin, loading } = useAdmin();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const list = useQuery({
    queryKey: ['admin-meetings'],
    queryFn: async () => (await adminApi.get<{ items: Meeting[] }>('/api/meetings')).data,
    enabled: !!admin,
  });

  const [form, setForm] = useState({
    type: 'COUNCIL',
    title: '',
    agenda: '',
    scheduledAt: '',
    quorum: '',
    resolutionsText: '',
  });

  const create = useMutation({
    mutationFn: async () => {
      const resolutions = form.resolutionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await adminApi.post('/api/meetings', {
        type: form.type,
        title: form.title,
        agenda: form.agenda || undefined,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        quorum: form.quorum ? Number(form.quorum) : undefined,
        resolutions,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-meetings'] });
      setForm({ type: 'COUNCIL', title: '', agenda: '', scheduledAt: '', quorum: '', resolutionsText: '' });
    },
  });

  if (loading) return <div style={PAGE}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const err = create.error
    ? axios.isAxiosError(create.error)
      ? create.error.response?.data?.error ?? create.error.message
      : 'Xato'
    : null;

  return (
    <div style={PAGE}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, color: '#122A4A' }}>Yig'ilishlar boshqaruvi</h2>
        <button style={{ ...BTN, background: '#374151' }} onClick={() => navigate('/admin')}>
          ← A'zolar
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate();
        }}
        style={{ background: '#F9FAFB', padding: 16, borderRadius: 8, marginBottom: 24 }}
      >
        <h3 style={{ marginTop: 0 }}>Yangi yig'ilish</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label>Sarlavha</label>
            <input style={INPUT} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label>Turi</label>
            <select style={INPUT} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="ANNUAL">Umumiy yig'ilish</option>
              <option value="COUNCIL">Kengash</option>
              <option value="EMERGENCY">Favqulodda</option>
              <option value="COMMISSION">Komissiya</option>
            </select>
          </div>
          <div>
            <label>Vaqti</label>
            <input
              style={INPUT}
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Kvorum (a'zo soni, ixtiyoriy)</label>
            <input
              style={INPUT}
              type="number"
              value={form.quorum}
              onChange={(e) => setForm({ ...form, quorum: e.target.value })}
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label>Kun tartibi</label>
            <textarea
              style={{ ...INPUT, minHeight: 60 }}
              value={form.agenda}
              onChange={(e) => setForm({ ...form, agenda: e.target.value })}
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label>Rezolyutsiyalar (har biri yangi qatorda)</label>
            <textarea
              style={{ ...INPUT, minHeight: 100 }}
              value={form.resolutionsText}
              onChange={(e) => setForm({ ...form, resolutionsText: e.target.value })}
              required
              placeholder="2026-yilgi byudjet tasdiqlansin&#10;Yangi ombor qurilishi"
            />
          </div>
        </div>
        <button style={{ ...BTN, marginTop: 12 }} disabled={create.isPending}>
          {create.isPending ? 'Saqlanmoqda…' : 'Yaratish'}
        </button>
        {err && <div style={{ color: '#B91C1C', marginTop: 8 }}>{err}</div>}
      </form>

      <h3 style={{ color: '#374151' }}>Mavjud yig'ilishlar</h3>
      {list.data && (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#F2F5FA', textAlign: 'left' }}>
              <th style={TH}>Sarlavha</th>
              <th style={TH}>Turi</th>
              <th style={TH}>Vaqti</th>
              <th style={TH}>Holat</th>
            </tr>
          </thead>
          <tbody>
            {list.data.items.map((m) => (
              <tr key={m.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                <td style={TD}>{m.title}</td>
                <td style={TD}>{m.type}</td>
                <td style={TD}>{new Date(m.scheduledAt).toLocaleString('uz-UZ')}</td>
                <td style={TD}>{m.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const TH: React.CSSProperties = { padding: '10px 12px', fontWeight: 600, color: '#374151' };
const TD: React.CSSProperties = { padding: '8px 12px', color: '#111827' };
