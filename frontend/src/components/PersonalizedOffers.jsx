// PersonalizedOffers.jsx — Feature 6
import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { IconSparkle, IconLotion } from './Icons';

export default function PersonalizedOffers({ userId, token }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !token) { setLoading(false); return; }
    fetch(`${API_URL}/offers/personalized/${userId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [userId, token]);

  if (loading) return null;
  if (!data || !data.recommendations?.length) return null;

  return (
    <div style={{ marginTop: '2rem', background: 'linear-gradient(135deg, #FDF8FE 0%, #F2EAF3 100%)', borderRadius: '16px', padding: '1.5rem', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
        <div>
          <div style={{ fontSize: '0.68rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <IconSparkle size={11} color="var(--text-muted)" /> Just For You
          </div>
          <h4 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: '1.4rem' }}>{data.message}</h4>
        </div>
        {data.inactiveDiscount > 0 && (
          <div style={{ background: 'var(--accent)', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
            -{data.inactiveDiscount}% OFF
          </div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
        {data.recommendations.slice(0, 4).map(p => (
          <div key={p._id} style={{ background: '#fff', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ height: '100px', background: '#F2EAF3', overflow: 'hidden' }}>
              {p.images?.[0] ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconLotion size={32} color="var(--border)" /></div>}
            </div>
            <div style={{ padding: '0.6rem' }}>
              <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
              <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>₹{p.price}</p>
              {p.concern && <p style={{ margin: '2px 0 0', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{Array.isArray(p.concern) ? p.concern[0] : p.concern}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
