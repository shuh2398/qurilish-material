import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Service { id: string; name: string; category: string; description: string; billingType: string; priceFrom?: string | null; provider?: string | null; isActive: boolean; }
interface Request {
  id: string; serviceId: string; memberId: string; status: string; notes?: string | null; reply?: string | null; assignedTo?: string | null;
  serviceName?: string; serviceCategory?: string; memberName?: string; createdAt: string;
}

const CATEGORIES = ['YURIDIK', 'BUXGALTERIYA', 'SUGURTA', 'IT', 'SERTIFIKAT', 'LABORATORIYA', 'EKSPORT', 'MARKETING', 'KADRLAR', 'YONGIN', 'BOSHQA'];
const BILLING = ['ABONEMENT', 'PER_REQUEST', 'FREE'];
const STATUSES = ['NEW', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'];
const STATUS_COLOR: Record<string, string> = { NEW: '#D97706', ACCEPTED: '#1E5FA8', IN_PROGRESS: '#7C3AED', COMPLETED: '#16A34A', REJECTED: '#DC2626', CANCELLED: '#6B7280' };

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

function fmt(s?: string | null): string { if (!s) return '—'; return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

export function AdminServices() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'list' | 'requests'>('list');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'YURIDIK', description: '', billingType: 'PER_REQUEST', priceFrom: '', provider: '' });

  const { data: services } = useQuery({
    queryKey: ['admin-services'],
    queryFn: async () => (await adminApi.get<{ count: number; items: Service[] }>('/api/admin/services')).data,
    enabled: !!admin,
  });

  const { data: requests } = useQuery({
    queryKey: ['admin-service-requests'],
    queryFn: async () => (await adminApi.get<{ count: number; items: Request[] }>('/api/admin/services/requests')).data,
    enabled: !!admin && tab === 'requests',
  });

  const create = useMutation({
    mutationFn: async () => (await adminApi.post('/api/admin/services', {
      name: form.name, category: form.category, description: form.description,
      billingType: form.billingType, priceFrom: form.priceFrom || undefined,
      provider: form.provider || undefined,
    })).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ name: '', category: 'YURIDIK', description: '', billingType: 'PER_REQUEST', priceFrom: '', provider: '' });
      qc.invalidateQueries({ queryKey: ['admin-services'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const toggle = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) =>
      (await adminApi.patch(`/api/admin/services/${id}`, { isActive })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-services'] }),
  });

  const updateReq = useMutation({
    mutationFn: async ({ id, status, reply, assignedTo }: { id: string; status: string; reply?: string; assignedTo?: string }) =>
      (await adminApi.patch(`/api/admin/services/requests/${id}`, { status, reply, assignedTo })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-service-requests'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const newReqCount = requests?.items.filter((r) => r.status === 'NEW').length ?? 0;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Xizmatlar markazi</h2>
        <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>← Dashboard</Link>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        <button onClick={() => setTab('list')} style={{ ...BTN, background: tab === 'list' ? '#1E5FA8' : '#E5E7EB', color: tab === 'list' ? '#fff' : '#374151' }}>Xizmatlar ({services?.count ?? 0})</button>
        <button onClick={() => setTab('requests')} style={{ ...BTN, background: tab === 'requests' ? '#1E5FA8' : '#E5E7EB', color: tab === 'requests' ? '#fff' : '#374151' }}>
          Arizalar{newReqCount > 0 && <span style={{ marginLeft: 6, padding: '2px 6px', background: '#DC2626', borderRadius: 10, fontSize: 11 }}>{newReqCount}</span>}
        </button>
      </div>

      {tab === 'list' && (
        <>
          {!showForm && <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi xizmat</button>}
          {showForm && (
            <div style={{ ...CARD, background: '#F2F5FA' }}>
              <h3>Yangi xizmat</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                <input style={INPUT} placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <select style={INPUT} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select style={INPUT} value={form.billingType} onChange={(e) => setForm({ ...form, billingType: e.target.value })}>
                    {BILLING.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <input style={INPUT} placeholder="Narx (so'm)" value={form.priceFrom} onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} />
                </div>
                <textarea style={{ ...INPUT, minHeight: 80 }} placeholder="Tavsif" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <input style={INPUT} placeholder="Provayder (xizmatni ko'rsatuvchi)" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>Saqlash</button>
                  <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
                </div>
              </div>
            </div>
          )}
          {services?.items.map((s) => (
            <div key={s.id} style={{ ...CARD, opacity: s.isActive ? 1 : 0.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>{s.category} · {s.billingType}{s.priceFrom && ` · ${fmt(s.priceFrom)} so'm`}</div>
                  <h3 style={{ margin: '4px 0' }}>{s.name}</h3>
                  <p style={{ fontSize: 13, color: '#374151', margin: 0 }}>{s.description}</p>
                  {s.provider && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>🤝 {s.provider}</div>}
                </div>
                <label style={{ fontSize: 12 }}>
                  <input type="checkbox" checked={s.isActive} onChange={(e) => toggle.mutate({ id: s.id, isActive: e.target.checked })} /> Faol
                </label>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'requests' && requests?.items.map((r) => (
        <RequestCard key={r.id} request={r} onUpdate={(updates) => updateReq.mutate({ id: r.id, ...updates })} />
      ))}
    </div>
  );
}

function RequestCard({ request, onUpdate }: { request: Request; onUpdate: (u: { status: string; reply?: string; assignedTo?: string }) => void }) {
  const [reply, setReply] = useState(request.reply ?? '');
  const [assignedTo, setAssignedTo] = useState(request.assignedTo ?? '');
  const editable = request.status !== 'COMPLETED' && request.status !== 'CANCELLED' && request.status !== 'REJECTED';

  return (
    <div style={CARD}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <span style={{ padding: '2px 8px', background: STATUS_COLOR[request.status] ?? '#999', color: '#fff', borderRadius: 4, fontSize: 11, marginRight: 8 }}>{request.status}</span>
          <b>{request.serviceName}</b>
          <span style={{ marginLeft: 8, fontSize: 12, color: '#6B7280' }}>· {request.memberName}</span>
        </div>
        <div style={{ fontSize: 11, color: '#6B7280' }}>{new Date(request.createdAt).toLocaleDateString('uz-UZ')}</div>
      </div>
      {request.notes && <div style={{ padding: 8, background: '#F9FAFB', borderRadius: 4, fontSize: 13, marginBottom: 8 }}>📝 {request.notes}</div>}
      {editable && (
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
          <input style={INPUT} placeholder="Mas'ul (xodim/komissiya)" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
          <input style={INPUT} placeholder="Javob/izoh" value={reply} onChange={(e) => setReply(e.target.value)} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUSES.filter((s) => s !== request.status).map((s) => (
              <button key={s} onClick={() => onUpdate({ status: s, reply: reply || undefined, assignedTo: assignedTo || undefined })}
                style={{ ...BTN, padding: '4px 10px', fontSize: 12, background: STATUS_COLOR[s] ?? '#1E5FA8' }}>
                → {s}
              </button>
            ))}
          </div>
        </div>
      )}
      {!editable && request.reply && <div style={{ fontSize: 13, color: '#16A34A' }}>✓ Javob: {request.reply}</div>}
    </div>
  );
}
