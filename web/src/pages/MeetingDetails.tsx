import { Navigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Tally {
  for: number;
  against: number;
  abstain: number;
  total: number;
  passed: boolean;
}
interface Resolution {
  id: string;
  text: string;
  tally: Tally;
  myVote?: { choice: 'FOR' | 'AGAINST' | 'ABSTAIN' };
}
interface Meeting {
  id: string;
  title: string;
  type: string;
  scheduledAt: string;
  status: string;
  agenda?: string | null;
  quorum?: number | null;
}
interface Details {
  meeting: Meeting;
  resolutions: Resolution[];
}

const PAGE: React.CSSProperties = {
  maxWidth: 960,
  margin: '24px auto',
  padding: 16,
  fontFamily: 'system-ui, sans-serif',
};

export function MeetingDetails() {
  const { id } = useParams<{ id: string }>();
  const { member, loading: authLoading } = useAuth();
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ['meeting', id],
    queryFn: async () => (await api.get<Details>(`/api/meetings/${id}`)).data,
    enabled: !!id && !authLoading && !!member,
  });

  const vote = useMutation({
    mutationFn: async (input: { resolutionId: string; choice: string }) => {
      await api.post(`/api/meetings/${id}/vote`, input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['meeting', id] }),
  });

  if (authLoading) return <div style={PAGE}>Yuklanmoqda…</div>;
  if (!member) return <Navigate to="/login" replace />;
  if (q.isLoading) return <div style={PAGE}>Yuklanmoqda…</div>;
  if (!q.data) return <div style={PAGE}>Topilmadi</div>;

  const { meeting, resolutions } = q.data;
  const voteErr = vote.error
    ? axios.isAxiosError(vote.error)
      ? vote.error.response?.data?.error ?? vote.error.message
      : 'Xato'
    : null;

  return (
    <div style={PAGE}>
      <h2 style={{ color: '#122A4A', marginBottom: 4 }}>{meeting.title}</h2>
      <div style={{ color: '#6B7280', marginBottom: 16 }}>
        {meeting.type} · {new Date(meeting.scheduledAt).toLocaleString('uz-UZ')} · Holat:{' '}
        {meeting.status}
        {meeting.quorum != null && ` · Kvorum: ${meeting.quorum}`}
      </div>
      {meeting.agenda && (
        <div style={{ padding: 12, background: '#F2F5FA', borderRadius: 8, marginBottom: 16 }}>
          {meeting.agenda}
        </div>
      )}

      <h3 style={{ color: '#374151' }}>Rezolyutsiyalar va ovoz</h3>
      <div style={{ display: 'grid', gap: 12 }}>
        {resolutions.map((r) => (
          <div
            key={r.id}
            style={{ border: '1px solid #E5E7EB', borderRadius: 10, padding: 16, background: '#fff' }}
          >
            <div style={{ fontWeight: 600 }}>{r.text}</div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#6B7280' }}>
              FOR: <b style={{ color: '#16A34A' }}>{r.tally.for}</b> · AGAINST:{' '}
              <b style={{ color: '#C0392B' }}>{r.tally.against}</b> · ABSTAIN: {r.tally.abstain} ·
              Jami: {r.tally.total}
            </div>

            <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {r.myVote ? (
                <div style={{ color: '#1E5FA8', fontWeight: 600 }}>
                  ✓ Sizning ovozingiz: {r.myVote.choice}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => vote.mutate({ resolutionId: r.id, choice: 'FOR' })}
                    style={{ ...BTN, background: '#16A34A' }}
                    disabled={vote.isPending}
                  >
                    Yoqlayman
                  </button>
                  <button
                    onClick={() => vote.mutate({ resolutionId: r.id, choice: 'AGAINST' })}
                    style={{ ...BTN, background: '#C0392B' }}
                    disabled={vote.isPending}
                  >
                    Qarshiman
                  </button>
                  <button
                    onClick={() => vote.mutate({ resolutionId: r.id, choice: 'ABSTAIN' })}
                    style={{ ...BTN, background: '#6B7280' }}
                    disabled={vote.isPending}
                  >
                    Betaraf
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {voteErr && (
        <div style={{ marginTop: 12, color: '#B91C1C' }}>{voteErr}</div>
      )}
    </div>
  );
}

const BTN: React.CSSProperties = {
  padding: '8px 14px',
  fontSize: 14,
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};
