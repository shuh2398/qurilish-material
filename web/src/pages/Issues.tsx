import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Issue {
  id: string;
  memberId: string;
  category: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  votesCount: number;
  memberName?: string;
  myUpvote?: boolean;
  createdAt: string;
}

const CATEGORIES = ['GAZ', 'KREDIT', 'BOJXONA', 'LOGISTIKA', 'SERTIFIKAT', 'SOLIQ', 'XOMASHYO', 'BOSHQA'];
const STATUS_COLORS: Record<string, string> = {
  OPEN: '#16A34A', IN_REVIEW: '#D97706', ESCALATED: '#EA580C', RESOLVED: '#0F766E', REJECTED: '#6B7280',
};
const PRIORITY_LABEL: Record<string, string> = { LOW: 'Past', MEDIUM: "O'rta", HIGH: 'Yuqori', CRITICAL: 'Kritik' };

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { width: '100%', padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, boxSizing: 'border-box', fontFamily: 'inherit' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };
const CTA: React.CSSProperties = { display: 'inline-block', padding: '6px 14px', background: '#1E5FA8', color: '#fff', textDecoration: 'none', borderRadius: 6, fontSize: 13 };

export function Issues() {
  const { member } = useAuth();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'BOSHQA', title: '', description: '', priority: 'MEDIUM' });
  const [err, setErr] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['issues', statusFilter],
    queryFn: async () => {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      return (await api.get<{ count: number; items: Issue[] }>(`/api/issues${params}`)).data;
    },
  });

  const upvote = useMutation({
    mutationFn: async (id: string) => (await api.post(`/api/issues/${id}/upvote`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['issues'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const create = useMutation({
    mutationFn: async () => (await api.post('/api/issues', form)).data,
    onSuccess: () => {
      setShowForm(false);
      setForm({ category: 'BOSHQA', title: '', description: '', priority: 'MEDIUM' });
      setErr(null);
      qc.invalidateQueries({ queryKey: ['issues'] });
    },
    onError: (e) => setErr(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>📣 Muammolar kanali</h2>
        <Link to="/" style={{ ...CTA, background: '#374151' }}>← Bosh sahifa</Link>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={INPUT as React.CSSProperties}>
          <option value="">Barcha holatlar</option>
          <option value="OPEN">Ochiq</option>
          <option value="IN_REVIEW">Ko'rib chiqilmoqda</option>
          <option value="ESCALATED">Eskalatsiya qilingan</option>
          <option value="RESOLVED">Hal qilingan</option>
        </select>
        {member && !showForm && (
          <button onClick={() => setShowForm(true)} style={BTN}>+ Yangi muammo</button>
        )}
      </div>

      {showForm && member && (
        <div style={{ ...CARD, background: '#F2F5FA' }}>
          <h3 style={{ marginTop: 0 }}>Yangi muammo</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={INPUT}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} style={INPUT}>
                <option value="LOW">Past</option>
                <option value="MEDIUM">O'rta</option>
                <option value="HIGH">Yuqori</option>
                <option value="CRITICAL">Kritik</option>
              </select>
            </div>
            <input style={INPUT} placeholder="Sarlavha (kamida 5 belgi)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea style={{ ...INPUT, minHeight: 80 }} placeholder="Muammoning batafsil tavsifi (kamida 10 belgi)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {err && <div style={{ color: '#B91C1C' }}>{err}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => create.mutate()} disabled={create.isPending} style={BTN}>
                {create.isPending ? 'Yuborilmoqda…' : 'Yuborish'}
              </button>
              <button onClick={() => { setShowForm(false); setErr(null); }} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
            </div>
          </div>
        </div>
      )}

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Muammolar topilmadi.</div>}

      {data?.items.map((i) => (
        <div key={i.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <span style={{ padding: '2px 8px', background: STATUS_COLORS[i.status] ?? '#999', color: '#fff', borderRadius: 4, fontSize: 11 }}>{i.status}</span>
                <span style={{ padding: '2px 8px', background: '#F3F4F6', borderRadius: 4, fontSize: 11 }}>{i.category}</span>
                <span style={{ fontSize: 11, color: '#6B7280' }}>{PRIORITY_LABEL[i.priority]}</span>
              </div>
              <h3 style={{ margin: '4px 0', color: '#111827' }}>{i.title}</h3>
              {i.memberName && <div style={{ fontSize: 12, color: '#6B7280' }}>👤 {i.memberName}</div>}
              <p style={{ marginTop: 8, color: '#374151', whiteSpace: 'pre-wrap' }}>{i.description}</p>
            </div>
            <div style={{ textAlign: 'center', minWidth: 100 }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1E5FA8' }}>{i.votesCount}</div>
              <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 6 }}>Qo'llab-quvvatlash</div>
              {member && !i.myUpvote && i.memberId !== member.id && (
                <button onClick={() => upvote.mutate(i.id)} disabled={upvote.isPending} style={{ ...BTN, padding: '4px 10px', fontSize: 12 }}>
                  👍 Men ham
                </button>
              )}
              {i.myUpvote && <div style={{ fontSize: 11, color: '#16A34A' }}>✓ Ovoz berdingiz</div>}
              {member && i.memberId === member.id && <div style={{ fontSize: 11, color: '#6B7280' }}>Sizning muammoyingiz</div>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
