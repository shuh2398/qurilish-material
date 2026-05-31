import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi, api } from '../api';
import { useAdmin } from '../admin';

interface Training { id: string; title: string; type: string; startDate: string; capacity?: number | null; enrolledCount?: number; }
interface Enrollment { id: string; memberId: string; attendeeName: string; completed: boolean; certIssued: boolean; memberName?: string; }

const BOX: React.CSSProperties = { maxWidth: 1000, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function AdminTrainings() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'SEMINAR', partnerOrg: '', startDate: '', durationDays: '', capacity: '', materialsUrl: '' });
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ['admin-trainings'],
    queryFn: async () => (await api.get<{ count: number; items: Training[] }>('/api/trainings')).data,
    enabled: !!admin,
  });

  const create = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/trainings', {
      title: form.title, type: form.type, partnerOrg: form.partnerOrg || undefined,
      startDate: new Date(form.startDate).toISOString(),
      durationDays: form.durationDays ? parseInt(form.durationDays) : undefined,
      capacity: form.capacity ? parseInt(form.capacity) : undefined,
      materialsUrl: form.materialsUrl || undefined,
    })).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ title: '', type: 'SEMINAR', partnerOrg: '', startDate: '', durationDays: '', capacity: '', materialsUrl: '' });
      qc.invalidateQueries({ queryKey: ['admin-trainings'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — O'quv kurslari</h2>
        <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi kurs</button>}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3>Yangi kurs</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Sarlavha" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <select style={INPUT} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="SEMINAR">Seminar</option>
                <option value="ONLINE">Online</option>
                <option value="CERT_COURSE">Sertifikat kursi</option>
                <option value="WORKSHOP">Master-klass</option>
              </select>
              <input style={INPUT} placeholder="Hamkor (O'zstandart, universitet)" value={form.partnerOrg} onChange={(e) => setForm({ ...form, partnerOrg: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              <input style={INPUT} type="number" placeholder="Davomiyligi (kun)" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} />
              <input style={INPUT} type="number" placeholder="Sig'im" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
            <input style={INPUT} placeholder="Materiallar URL" value={form.materialsUrl} onChange={(e) => setForm({ ...form, materialsUrl: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>Saqlash</button>
              <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {data?.items.map((t) => (
        <div key={t.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ margin: 0 }}>{t.title}</h3>
              <div style={{ fontSize: 13, color: '#374151' }}>
                {t.type} · {new Date(t.startDate).toLocaleDateString('uz-UZ')}
                {t.capacity && <> · Yozilgan: {t.enrolledCount ?? 0}/{t.capacity}</>}
              </div>
            </div>
            <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} style={BTN}>
              {expanded === t.id ? 'Yopish' : 'Tinglovchilar'}
            </button>
          </div>
          {expanded === t.id && <Enrollments trainingId={t.id} />}
        </div>
      ))}
    </div>
  );
}

function Enrollments({ trainingId }: { trainingId: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['enrollments', trainingId],
    queryFn: async () => (await adminApi.get<{ items: Enrollment[] }>(`/api/admin/trainings/${trainingId}/enrollments`)).data,
  });
  const complete = useMutation({
    mutationFn: async ({ id, certIssued }: { id: string; certIssued: boolean }) =>
      (await adminApi.patch(`/api/admin/trainings/enrollments/${id}/complete`, { certIssued })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollments', trainingId] }),
  });
  if (!data?.items?.length) return <div style={{ marginTop: 12, color: '#6B7280', fontSize: 13 }}>Tinglovchilar yo'q.</div>;
  return (
    <div style={{ marginTop: 12, padding: 12, background: '#F9FAFB', borderRadius: 8 }}>
      {data.items.map((e) => (
        <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 6, borderTop: '1px solid #E5E7EB', fontSize: 13 }}>
          <div>
            <b>{e.attendeeName}</b> · {e.memberName}
            {e.completed && <span style={{ marginLeft: 8, color: '#16A34A' }}>✓ Tamomlangan</span>}
            {e.certIssued && <span style={{ marginLeft: 8, color: '#7C3AED' }}>📜 Sertifikat</span>}
          </div>
          {!e.completed && (
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => complete.mutate({ id: e.id, certIssued: false })} style={{ ...BTN, padding: '4px 10px' }}>Tamomladi</button>
              <button onClick={() => complete.mutate({ id: e.id, certIssued: true })} style={{ ...BTN, padding: '4px 10px', background: '#7C3AED' }}>+ Sertifikat</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
