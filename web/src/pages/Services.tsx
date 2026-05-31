import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { api } from '../api';
import { useAuth } from '../auth';

interface Service {
  id: string; name: string; category: string; description: string;
  billingType: string; priceFrom?: string | null; provider?: string | null;
}
interface MyRequest {
  id: string; serviceId: string; status: string; notes?: string | null; reply?: string | null;
  serviceName?: string; serviceCategory?: string; createdAt: string;
}

const CAT_LABEL: Record<string, string> = {
  YURIDIK: '⚖️ Yuridik', BUXGALTERIYA: '📊 Buxgalteriya', SUGURTA: '🛡 Sug\'urta',
  IT: '💻 IT/Raqamlashtirish', SERTIFIKAT: '📜 Sertifikatlash', LABORATORIYA: '🔬 Laboratoriya',
  EKSPORT: '🚚 Eksport', MARKETING: '📢 Marketing', KADRLAR: '🎓 Kadrlar',
  YONGIN: '🔥 Mehnat/Yong\'in xavfsizligi', BOSHQA: 'Boshqa',
};
const BILLING_LABEL: Record<string, string> = { ABONEMENT: "Oylik abonement", PER_REQUEST: "Har ariza uchun", FREE: "Bepul" };
const STATUS_COLOR: Record<string, string> = {
  NEW: '#D97706', ACCEPTED: '#1E5FA8', IN_PROGRESS: '#7C3AED',
  COMPLETED: '#16A34A', REJECTED: '#DC2626', CANCELLED: '#6B7280',
};

const BOX: React.CSSProperties = { maxWidth: 1100, margin: '40px auto', padding: 24, fontFamily: 'system-ui, sans-serif' };
const GRID: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 };
const CARD: React.CSSProperties = { padding: 16, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' };
const INPUT: React.CSSProperties = { padding: '8px 12px', fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 6, width: '100%', boxSizing: 'border-box' };
const BTN: React.CSSProperties = { padding: '8px 16px', fontSize: 14, background: '#1E5FA8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' };

function fmt(s?: string | null): string { if (!s) return ''; return BigInt(s).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

export function Services() {
  const { member } = useAuth();
  const qc = useQueryClient();
  const [req, setReq] = useState<{ serviceId: string; notes: string } | null>(null);

  const { data: services, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: async () => (await api.get<{ count: number; items: Service[] }>('/api/services')).data,
  });

  const { data: myRequests } = useQuery({
    queryKey: ['my-service-requests'],
    queryFn: async () => (await api.get<{ count: number; items: MyRequest[] }>('/api/services/me/requests')).data,
    enabled: !!member,
  });

  const submit = useMutation({
    mutationFn: async () => {
      if (!req) return;
      return (await api.post('/api/services/request', { serviceId: req.serviceId, notes: req.notes || undefined })).data;
    },
    onSuccess: () => {
      setReq(null);
      qc.invalidateQueries({ queryKey: ['my-service-requests'] });
      alert("Ariza yuborildi");
    },
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => (await api.post(`/api/services/requests/${id}/cancel`, {})).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-service-requests'] }),
    onError: (e) => alert(axios.isAxiosError(e) ? e.response?.data?.error ?? e.message : 'Xato'),
  });

  return (
    <div style={BOX}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#122A4A', margin: 0 }}>🤝 A'zolar uchun xizmatlar</h2>
        <Link to="/" style={{ padding: '6px 14px', background: '#374151', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>← Bosh sahifa</Link>
      </div>
      <p style={{ color: '#6B7280' }}>
        Uyushma a'zolari uchun ulushli/abonement narxda professional xizmatlar markazi.
        Ustav 2.2-bandiga muvofiq.
      </p>

      {member && myRequests && myRequests.items.length > 0 && (
        <div style={{ ...CARD, background: '#F2F5FA', marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>📋 Mening arizalarim ({myRequests.count})</h3>
          {myRequests.items.map((r) => (
            <div key={r.id} style={{ padding: 10, borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <b>{r.serviceName}</b>
                <span style={{ marginLeft: 8, padding: '2px 8px', background: STATUS_COLOR[r.status] ?? '#999', color: '#fff', borderRadius: 4, fontSize: 11 }}>{r.status}</span>
                {r.notes && <div style={{ fontSize: 12, color: '#374151', marginTop: 4 }}>Sizning ariza: {r.notes}</div>}
                {r.reply && <div style={{ fontSize: 12, color: '#16A34A', marginTop: 4 }}>Admin javobi: {r.reply}</div>}
              </div>
              {(r.status === 'NEW' || r.status === 'ACCEPTED') && (
                <button onClick={() => { if (confirm("Bekor qilishni tasdiqlaysizmi?")) cancel.mutate(r.id); }} style={{ ...BTN, padding: '4px 10px', background: '#DC2626' }}>Bekor</button>
              )}
            </div>
          ))}
        </div>
      )}

      {isLoading && <div>Yuklanmoqda…</div>}
      <div style={GRID}>
        {services?.items.map((s) => (
          <div key={s.id} style={CARD}>
            <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{CAT_LABEL[s.category] ?? s.category}</div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: 16 }}>{s.name}</h3>
            <p style={{ color: '#374151', fontSize: 13, margin: '6px 0' }}>{s.description}</p>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 8 }}>
              💰 {BILLING_LABEL[s.billingType] ?? s.billingType}
              {s.priceFrom && <span style={{ marginLeft: 8 }}>· dan: <b>{fmt(s.priceFrom)} so'm</b></span>}
            </div>
            {s.provider && <div style={{ fontSize: 12, color: '#6B7280' }}>🤝 {s.provider}</div>}
            {member && (
              req?.serviceId === s.id ? (
                <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
                  <textarea style={{ ...INPUT, minHeight: 60 }} placeholder="Ariza matni (ixtiyoriy)" value={req.notes} onChange={(e) => setReq({ ...req, notes: e.target.value })} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => submit.mutate()} disabled={submit.isPending} style={BTN}>Yuborish</button>
                    <button onClick={() => setReq(null)} style={{ ...BTN, background: 'transparent', color: '#374151', border: '1px solid #D1D5DB' }}>Bekor</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setReq({ serviceId: s.id, notes: '' })} style={{ ...BTN, marginTop: 10, background: '#16A34A' }}>
                  ✋ Ariza yuborish
                </button>
              )
            )}
            {!member && <div style={{ marginTop: 10, fontSize: 12, color: '#6B7280' }}>Ariza yuborish uchun <Link to="/login">kiring</Link></div>}
          </div>
        ))}
      </div>
    </div>
  );
}
