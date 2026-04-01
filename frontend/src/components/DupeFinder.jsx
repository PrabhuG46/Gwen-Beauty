// DupeFinder.jsx — Feature 7
import { useState } from 'react';
import { API_URL } from '../config';

export default function DupeFinder({ productId }) {
  const [dupes, setDupes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  async function findDupes() {
    if (dupes) { setOpen(o => !o); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/dupes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) { setDupes(await res.json()); setOpen(true); }
    } catch {}
    setLoading(false);
  }

  return (
    <div style={{ marginTop: '1rem' }}>
      <button onClick={findDupes} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', border: '1px solid var(--border)', background: 'transparent', cursor: loading ? 'wait' : 'pointer', fontFamily: 'inherit', fontSize: '0.8rem', borderRadius: '6px', color: 'var(--text-main)', transition: 'all 0.2s' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--pink-light)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; }}
      >
        <span>💸</span>
        {loading ? 'Searching...' : open ? 'Hide Alternatives' : 'Find Cheaper Alternative'}
      </button>

      {open && dupes && (
        <div style={{ marginTop: '1rem', background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.2rem' }}>
          <h4 style={{ margin: '0 0 1rem', fontSize: '0.9rem', fontWeight: 700 }}>💰 Cheaper Alternatives</h4>
          {dupes.dupes?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No cheaper alternatives found in this category.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {dupes.dupes.map(d => (
                <div key={d._id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: '#fff', borderRadius: '8px', padding: '0.75rem', border: '1px solid #f0e8e4' }}>
                  {d.images?.[0] ? <img src={d.images[0]} alt={d.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} /> : <div style={{ width: '50px', height: '50px', background: '#f5ede9', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🧴</div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.similarity}% ingredient match</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent)' }}>₹{d.price}</div>
                    <div style={{ fontSize: '0.7rem', color: '#2e7d32', fontWeight: 600 }}>Save ₹{d.savings}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
