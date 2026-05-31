import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi, api } from '../api';
import { useAdmin } from '../admin';

interface Project { id: string; title: string; customer?: string | null; totalValue?: string | null; status: string; }
interface Member { id: string; companyName: string; type: string; }

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const BTN: React.CSSProperties = { padding: '6px 14px', fontSize: 13, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const INPUT: React.CSSProperties = { padding: '6px 10px', fontSize: 13, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };

export function AdminProjects() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', customer: '', totalValue: '', deadline: '', description: '' });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [partForm, setPartForm] = useState({ memberId: '', role: '', sharePct: '', amount: '' });

  const { data } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: async () => (await api.get<{ count: number; items: Project[] }>('/api/projects')).data,
    enabled: !!admin,
  });

  const { data: members } = useQuery({
    queryKey: ['admin-members-list'],
    queryFn: async () => (await adminApi.get<{ items: Member[] }>('/api/admin/members')).data.items,
    enabled: !!admin,
  });

  const create = useMutation({
    mutationFn: async () =>
      (await adminApi.post('/api/admin/projects', {
        title: form.title,
        customer: form.customer || undefined,
        totalValue: form.totalValue || undefined,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : undefined,
        description: form.description || undefined,
      })).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ title: '', customer: '', totalValue: '', deadline: '', description: '' });
      qc.invalidateQueries({ queryKey: ['admin-projects'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const addPart = useMutation({
    mutationFn: async (projectId: string) =>
      (await adminApi.post(`/api/admin/projects/${projectId}/participants`, {
        memberId: partForm.memberId,
        role: partForm.role,
        sharePct: partForm.sharePct ? parseFloat(partForm.sharePct) : undefined,
        amount: partForm.amount || undefined,
      })).data,
    onSuccess: () => {
      setPartForm({ memberId: '', role: '', sharePct: '', amount: '' });
      qc.invalidateQueries();
      alert("Ishtirokchi qo'shildi");
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Mega loyihalar</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
          <Link to="/admin/procurement" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Xaridlar</Link>
        </div>
      </div>

      {!showForm && <button onClick={() => setShowForm(true)} style={{ ...BTN, background: '#16A34A', marginBottom: 16 }}>+ Yangi loyiha</button>}

      {showForm && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3>Yangi mega loyiha</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <input style={INPUT} placeholder="Sarlavha" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input style={INPUT} placeholder="Buyurtmachi" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={INPUT} placeholder="Jami qiymat (so'm)" value={form.totalValue} onChange={(e) => setForm({ ...form, totalValue: e.target.value })} />
              <input style={INPUT} type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <textarea style={{ ...INPUT, minHeight: 60 }} placeholder="Tavsif" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>Saqlash</button>
              <button onClick={() => setShowForm(false)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {data?.items.map((p) => (
        <div key={p.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: '0 0 6px 0' }}>{p.title}</h3>
              <div style={{ fontSize: 13, color: '#374151' }}>{p.customer ?? '—'} · {p.status}</div>
            </div>
            <button onClick={() => setExpanded(expanded === p.id ? null : p.id)} style={BTN}>
              {expanded === p.id ? 'Yopish' : '+ Ishtirokchi'}
            </button>
          </div>
          {expanded === p.id && (
            <div style={{ marginTop: 12, padding: 12, background: '#F9FAFB', borderRadius: 8, display: 'grid', gap: 8 }}>
              <select style={INPUT} value={partForm.memberId} onChange={(e) => setPartForm({ ...partForm, memberId: e.target.value })}>
                <option value="">A'zoni tanlang</option>
                {members?.map((m) => <option key={m.id} value={m.id}>{m.companyName} ({m.type})</option>)}
              </select>
              <input style={INPUT} placeholder="Rol (beton, g'isht, logistika)" value={partForm.role} onChange={(e) => setPartForm({ ...partForm, role: e.target.value })} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input style={INPUT} type="number" placeholder="Ulush %" value={partForm.sharePct} onChange={(e) => setPartForm({ ...partForm, sharePct: e.target.value })} />
                <input style={INPUT} placeholder="Summa (so'm)" value={partForm.amount} onChange={(e) => setPartForm({ ...partForm, amount: e.target.value })} />
              </div>
              <button onClick={() => addPart.mutate(p.id)} style={BTN}>Qo'shish</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
