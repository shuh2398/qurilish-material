import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { adminApi } from '../api';
import { useAdmin } from '../admin';

interface Issue {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  votesCount: number;
  memberName?: string;
  assignedTo?: string | null;
  resolution?: string | null;
  createdAt: string;
}

const STATUSES = ['OPEN', 'IN_REVIEW', 'ESCALATED', 'RESOLVED', 'REJECTED'];

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '6px 10px', fontSize: 13, border: '1px solid #D1D5DB', borderRadius: 6, fontFamily: 'inherit' };
const BTN: React.CSSProperties = { padding: '6px 12px', fontSize: 13, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

export function AdminIssues() {
  const { admin, loading } = useAdmin();
  const qc = useQueryClient();
  const [status, setStatus] = useState<string>('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ status: string; assignedTo: string; resolution: string }>({ status: '', assignedTo: '', resolution: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-issues', status],
    queryFn: async () => {
      const params = status ? `?status=${status}` : '';
      return (await adminApi.get<{ count: number; items: Issue[] }>(`/api/admin/issues${params}`)).data;
    },
    enabled: !!admin,
  });

  const patch = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: object }) =>
      (await adminApi.patch(`/api/admin/issues/${id}`, body)).data,
    onSuccess: () => {
      setExpanded(null);
      qc.invalidateQueries({ queryKey: ['admin-issues'] });
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  if (loading) return <div style={BOX}>Yuklanmoqda…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🛡 Admin — Muammolar</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>A'zolar</Link>
          <Link to="/admin/meetings" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>Yig'ilishlar</Link>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={INPUT}>
          <option value="">Barchasi</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Muammolar yo'q.</div>}

      {data?.items.map((i) => (
        <div key={i.id} style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                <span style={{ padding: '2px 8px', background: '#1E5FA8', color: '#fff', borderRadius: 4, fontSize: 11 }}>{i.status}</span>
                <span style={{ padding: '2px 8px', background: '#F3F4F6', borderRadius: 4, fontSize: 11 }}>{i.category}</span>
                <span style={{ fontSize: 11, color: '#6B7280' }}>{i.priority}</span>
                <span style={{ fontSize: 11, color: '#6B7280' }}>👥 {i.votesCount}</span>
              </div>
              <h4 style={{ margin: '4px 0' }}>{i.title}</h4>
              {i.memberName && <div style={{ fontSize: 12, color: '#6B7280' }}>{i.memberName}</div>}
              <p style={{ marginTop: 6, fontSize: 13, color: '#374151', whiteSpace: 'pre-wrap' }}>{i.description}</p>
              {i.resolution && (
                <div style={{ marginTop: 8, padding: 8, background: '#ECFDF5', borderLeft: '3px solid #16A34A', fontSize: 13 }}>
                  <b>Yechim:</b> {i.resolution}
                </div>
              )}
              {i.assignedTo && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Mas'ul: {i.assignedTo}</div>}
            </div>
            <button
              onClick={() => {
                if (expanded === i.id) setExpanded(null);
                else {
                  setExpanded(i.id);
                  setEditForm({ status: i.status, assignedTo: i.assignedTo ?? '', resolution: i.resolution ?? '' });
                }
              }}
              style={BTN}
            >
              {expanded === i.id ? 'Yopish' : '✎ Boshqarish'}
            </button>
          </div>

          {expanded === i.id && (
            <div style={{ marginTop: 12, padding: 12, background: '#F9FAFB', borderRadius: 8, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label style={{ width: 100, fontSize: 13 }}>Status:</label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} style={INPUT}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label style={{ width: 100, fontSize: 13 }}>Mas'ul:</label>
                <input style={{ ...INPUT, flex: 1 }} value={editForm.assignedTo} onChange={(e) => setEditForm({ ...editForm, assignedTo: e.target.value })} placeholder="Komissiya/shaxs" />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <label style={{ width: 100, fontSize: 13 }}>Yechim:</label>
                <textarea style={{ ...INPUT, flex: 1, minHeight: 60 }} value={editForm.resolution} onChange={(e) => setEditForm({ ...editForm, resolution: e.target.value })} />
              </div>
              <div>
                <button
                  onClick={() =>
                    patch.mutate({
                      id: i.id,
                      body: {
                        status: editForm.status !== i.status ? editForm.status : undefined,
                        assignedTo: editForm.assignedTo || null,
                        resolution: editForm.resolution || null,
                      },
                    })
                  }
                  disabled={patch.isPending}
                  style={BTN}
                >
                  Saqlash
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
