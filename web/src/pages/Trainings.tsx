import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Training {
  id: string; title: string; type: string; partnerOrg?: string | null;
  startDate: string; durationDays?: number | null; capacity?: number | null;
  materialsUrl?: string | null; enrolledCount?: number;
}

const BOX: React.CSSProperties = { maxWidth: 920, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, marginBottom: 12, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6 };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

const TYPE_LABEL: Record<string, string> = { SEMINAR: 'Seminar', ONLINE: 'Online', CERT_COURSE: 'Sertifikat kursi', WORKSHOP: 'Master-klass' };

export function Trainings() {
  const { member } = useAuth();
  const qc = useQueryClient();
  const [enroll, setEnroll] = useState<{ trainingId: string; attendeeName: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['trainings'],
    queryFn: async () => (await api.get<{ count: number; items: Training[] }>('/api/trainings')).data,
  });

  const enrollMut = useMutation({
    mutationFn: async () => {
      if (!enroll) return;
      return (await api.post(`/api/trainings/${enroll.trainingId}/enroll`, { attendeeName: enroll.attendeeName })).data;
    },
    onSuccess: () => { setEnroll(null); qc.invalidateQueries(); alert("Yozildingiz!"); },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🎓 O'quv kurslari</h2>
        <Link to="/" style={{ ...BTN, textDecoration: 'none', background: '#374151' }}>← Bosh sahifa</Link>
      </div>
      <p style={{ color: '#6B7280' }}>PQ-365 doirasidagi malaka oshirish kurslari. A'zolar yoziladi va sertifikat oladi.</p>

      {isLoading && <div>Yuklanmoqda…</div>}
      {data && data.items.length === 0 && <div style={{ color: '#6B7280' }}>Kurslar yo'q.</div>}

      {data?.items.map((t) => {
        const full = t.capacity && (t.enrolledCount ?? 0) >= t.capacity;
        return (
          <div key={t.id} style={CARD}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ margin: '0 0 6px 0' }}>{t.title}</h3>
                <div style={{ fontSize: 13, color: '#374151' }}>
                  {TYPE_LABEL[t.type] ?? t.type}
                  {t.partnerOrg && <> · 🤝 {t.partnerOrg}</>}
                  {t.durationDays && <> · ⏱ {t.durationDays} kun</>}
                </div>
                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                  Boshlanish: {new Date(t.startDate).toLocaleDateString('uz-UZ')}
                  {t.capacity && <> · Yozilgan: <b>{t.enrolledCount ?? 0}</b>/{t.capacity}</>}
                </div>
                {t.materialsUrl && <a href={t.materialsUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>📚 Materiallar</a>}
              </div>
              {member && (
                enroll?.trainingId === t.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input style={INPUT} placeholder="Tinglovchi F.I.SH" value={enroll.attendeeName} onChange={(e) => setEnroll({ ...enroll, attendeeName: e.target.value })} />
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => enrollMut.mutate()} disabled={enrollMut.isPending || !enroll.attendeeName} style={BTN}>Yozilish</button>
                      <button onClick={() => setEnroll(null)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setEnroll({ trainingId: t.id, attendeeName: '' })}
                    disabled={!!full}
                    style={{ ...BTN, background: full ? '#9CA3AF' : '#16A34A' }}
                  >
                    {full ? "To'lgan" : "✋ Yozilish"}
                  </button>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
