// ProductVerifier.jsx — Feature 12 + IngredientComparison — Feature 14
import { useState } from 'react';
import { API_URL } from '../config';

/* ── Product Authenticity Verifier ─────────────────────────────── */
export function ProductVerifier() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function verify() {
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      setResult(await res.json());
    } catch {
      setResult({ message: 'Connection error', authentic: false });
    }
    setLoading(false);
  }

  return (
    <div style={{ padding: '1.5rem', background: '#faf9f6', borderRadius: '12px', border: '1px solid var(--border)' }}>
      <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700 }}>🔐 Verify Product Authenticity</h4>
      <p style={{ margin: '0 0 1rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>Enter the serial code printed on your product packaging.</p>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. GW-2024-XXXXXX" onKeyDown={e => e.key === 'Enter' && verify()} style={{ flex: 1, padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.9rem' }} />
        <button onClick={verify} disabled={loading} style={{ padding: '10px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'wait' : 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
          {loading ? '...' : 'Verify'}
        </button>
      </div>
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px', background: result.authentic ? '#e8f5e9' : '#ffebee', border: `1px solid ${result.authentic ? '#a5d6a7' : '#ef9a9a'}` }}>
          <p style={{ margin: 0, fontWeight: 700, color: result.authentic ? '#2e7d32' : '#c62828', fontSize: '0.9rem' }}>{result.message}</p>
          {result.product && <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#555' }}>Product: {result.product.name}</p>}
          {result.alreadyVerified && <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#e65100' }}>⚠️ This code was already used. If this product is new, it may not be genuine.</p>}
        </div>
      )}
    </div>
  );
}

/* ── Ingredient Comparison Tool ────────────────────────────────── */
export function IngredientComparison({ products = [] }) {
  const [idA, setIdA] = useState('');
  const [idB, setIdB] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  async function compare() {
    if (!idA || !idB || idA === idB) return;
    setLoading(true);
    setComparison(null);
    try {
      const res = await fetch(`${API_URL}/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIdA: idA, productIdB: idB }),
      });
      if (res.ok) setComparison(await res.json());
    } catch {}
    setLoading(false);
  }

  return (
    <div style={{ marginTop: '1rem' }}>
      <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 700 }}>🧪 Compare Ingredients</h4>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {[{ label: 'Product A', val: idA, set: setIdA }, { label: 'Product B', val: idB, set: setIdB }].map(({ label, val, set }) => (
          <div key={label} style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>{label}</label>
            <select value={val} onChange={e => set(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.85rem', background: '#fff' }}>
              <option value="">Select product...</option>
              {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
        ))}
        <button onClick={compare} disabled={loading || !idA || !idB || idA === idB} style={{ padding: '10px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, whiteSpace: 'nowrap', opacity: (!idA || !idB || idA === idB) ? 0.5 : 1 }}>
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>

      {comparison && (
        <div style={{ marginTop: '1.5rem' }}>
          {/* Similarity bar */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{comparison.comparison.similarityPercent}%</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Ingredient Similarity</div>
            <div style={{ height: '8px', background: '#f0e8e4', borderRadius: '4px', margin: '0.5rem auto', maxWidth: '300px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${comparison.comparison.similarityPercent}%`, background: 'var(--accent)', borderRadius: '4px', transition: 'width 0.6s ease' }} />
            </div>
          </div>

          {/* Side-by-side table */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[comparison.productA, comparison.productB].map((p, i) => (
              <div key={i} style={{ background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.9rem' }}>{p.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '0.5rem' }}>₹{p.price}</div>
                {p.safetyFlags?.length > 0 && (
                  <div style={{ marginBottom: '0.5rem', padding: '4px 8px', background: '#fff3e0', borderRadius: '4px', fontSize: '0.72rem', color: '#e65100' }}>
                    ⚠️ Contains: {p.safetyFlags.join(', ')}
                  </div>
                )}
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Ingredients ({p.ingredients?.length || 0}):</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {(p.ingredients || []).slice(0, 12).map(ing => {
                    const shared = comparison.comparison.shared.includes(ing.toLowerCase().trim());
                    return <span key={ing} style={{ padding: '2px 8px', borderRadius: '20px', fontSize: '0.65rem', background: shared ? '#e8f5e9' : '#f5ede9', color: shared ? '#2e7d32' : 'var(--text-muted)', border: `1px solid ${shared ? '#a5d6a7' : 'var(--border)'}` }}>{ing}</span>;
                  })}
                  {p.ingredients?.length > 12 && <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', padding: '2px 6px' }}>+{p.ingredients.length - 12} more</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Shared & unique */}
          <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            {[
              { label: '🟢 Shared', items: comparison.comparison.shared, color: '#e8f5e9', border: '#a5d6a7' },
              { label: '🔵 Only in A', items: comparison.comparison.onlyInA, color: '#e3f2fd', border: '#90caf9' },
              { label: '🟠 Only in B', items: comparison.comparison.onlyInB, color: '#fff3e0', border: '#ffcc80' },
            ].map(({ label, items, color, border }) => (
              <div key={label} style={{ background: color, border: `1px solid ${border}`, borderRadius: '8px', padding: '0.75rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.4rem' }}>{label} ({items.length})</div>
                <div style={{ fontSize: '0.7rem', color: '#555', lineHeight: 1.8 }}>{items.slice(0, 5).join(', ')}{items.length > 5 ? `... +${items.length - 5}` : ''}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
