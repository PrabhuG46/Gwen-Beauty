// SubscriptionPanel.jsx — Feature 9
import { useState, useEffect } from 'react';
import { API_URL } from '../config';

const FREQ_LABELS = { monthly: 'Every Month', '2months': 'Every 2 Months', '3months': 'Every 3 Months' };

export default function SubscriptionPanel({ userId, token }) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => { fetchSubs(); }, []);

  async function fetchSubs() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/subscription/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setSubscriptions(await res.json());
    } catch {}
    setLoading(false);
  }

  async function cancel(id) {
    setCancelling(id);
    try {
      await fetch(`${API_URL}/subscription/${id}/cancel`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
      await fetchSubs();
    } catch {}
    setCancelling(null);
  }

  function daysUntil(date) {
    const diff = new Date(date) - new Date();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>🔄 Auto-Replenish</h3>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{subscriptions.length} active</span>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Loading subscriptions...</p>
      ) : subscriptions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: '#faf9f6', borderRadius: '12px', border: '1px dashed var(--border)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔄</div>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>No active subscriptions. Subscribe to products from the shop to never run out!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {subscriptions.map(sub => {
            const days = daysUntil(sub.nextRefillDate);
            const urgent = days <= 7;
            return (
              <div key={sub._id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: '#faf9f6', border: `1px solid ${urgent ? '#f9a825' : 'var(--border)'}`, borderRadius: '12px', padding: '1rem', transition: 'border-color 0.2s' }}>
                {sub.product?.images?.[0] ? <img src={sub.product.images[0]} alt={sub.product.name} style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} /> : <div style={{ width: '56px', height: '56px', background: '#f5ede9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>🧴</div>}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub.product?.name}</p>
                  <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{FREQ_LABELS[sub.frequency]} × {sub.quantity}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: urgent ? '#e65100' : '#2e7d32', fontWeight: 600 }}>
                    {urgent ? `⚠️ ` : `✅ `}Refill in {days} day{days !== 1 ? 's' : ''}
                  </p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent)' }}>₹{sub.product?.price}</p>
                  <button onClick={() => cancel(sub._id)} disabled={cancelling === sub._id} style={{ padding: '4px 10px', fontSize: '0.7rem', background: 'none', border: '1px solid #ccc', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', color: 'var(--text-muted)' }}>
                    {cancelling === sub._id ? '...' : 'Cancel'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
