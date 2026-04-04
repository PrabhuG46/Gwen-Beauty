// SmartSearch.jsx — Feature 8
import { useState, useEffect, useRef } from 'react';
import { API_URL } from '../config';

const CONCERNS = ['acne', 'dark spots', 'dryness', 'brightening', 'anti-aging', 'hydration'];
const SKIN_TYPES = ['oily', 'dry', 'combination', 'sensitive', 'normal'];

export default function SmartSearch({ onResults, onClose, onProductModal }) {
  const [query, setQuery] = useState('');
  const [concern, setConcern] = useState('');
  const [skinType, setSkinType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleSearch(e) {
    e?.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (concern) params.set('concern', concern);
      if (skinType) params.set('skinType', skinType);
      if (maxPrice) params.set('maxPrice', maxPrice);

      const res = await fetch(`${API_URL}/search?${params}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.products || []);
        onResults?.(data.products || []);
      }
    } catch {}
    setLoading(false);
  }

  function clearAll() {
    setQuery(''); setConcern(''); setSkinType(''); setMaxPrice('');
    setResults([]); setSearched(false);
  }

  return (
    <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
      {/* Search Bar */}
      <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', padding: '1rem 1.2rem', borderBottom: '1px solid var(--border)', gap: '0.75rem' }}>
        
          <svg className="icon-svg" style={{ flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20L16 16" />
          </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Try: 'acne under 500' or 'oily skin serum'..."
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '0.95rem', fontFamily: 'inherit', background: 'transparent', color: 'var(--text-main)' }}
        />
        {(query || concern || skinType || maxPrice) && (
          <button type="button" onClick={clearAll} style={{ background: 'none', flexShrink: 0, border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1rem' }}>✕</button>
        )}
        <button type="submit" style={{ padding: '7px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.82rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {loading ? '...' : 'Search'}
        </button>
      </form>

      {/* Filters */}
      <div style={{ padding: '0.75rem 1.2rem', background: '#faf9f6', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Filters:</span>

        <select value={concern} onChange={e => setConcern(e.target.value)} style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.78rem', fontFamily: 'inherit', background: concern ? 'var(--pink-light)' : '#fff', color: 'var(--text-main)', cursor: 'pointer' }}>
          <option value="">All Concerns</option>
          {CONCERNS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select value={skinType} onChange={e => setSkinType(e.target.value)} style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.78rem', fontFamily: 'inherit', background: skinType ? 'var(--pink-light)' : '#fff', color: 'var(--text-main)', cursor: 'pointer' }}>
          <option value="">All Skin Types</option>
          {SKIN_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Max ₹</span>
          <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="500" style={{ width: '70px', padding: '4px 8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.78rem', fontFamily: 'inherit' }} />
        </div>

        <button onClick={handleSearch} style={{ padding: '4px 12px', fontSize: '0.75rem', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' }}>Apply</button>
      </div>

      {/* Results */}
      {searched && (
        <div style={{ padding: '1rem 1.2rem', maxHeight: '360px', overflowY: 'auto' }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Searching...</p>
          ) : results.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '2rem' }}>
                <svg
                  className="icon-svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>   
              <p style={{ color: 'var(--text-muted)' }}>No products found. Try different keywords.</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0 0 0.75rem' }}>{results.length} result{results.length !== 1 ? 's' : ''}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {results.map(p => (
                  <div key={p._id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.6rem', borderRadius: '8px', background: '#faf9f6', border: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f0e8e4'}
                    onMouseLeave={e => e.currentTarget.style.background = '#faf9f6'}
                    onClick={() => {
                      if (onProductModal) onProductModal(p._id);
                      if (onClose) onClose();
                    }}
                  >
                    {p.images?.[0] ? <img src={p.images[0]} alt={p.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} /> : <div style={{ width: '44px', height: '44px', background: '#f5ede9', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🧴</div>}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.category} {p.concern?.length ? `• ${p.concern.join(', ')}` : ''}</p>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>₹{p.price}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {!searched && (
        <div style={{ padding: '1rem 1.2rem' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}><svg
            className="icon-svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Bulb */}
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M8 14c-1.5-1.2-2.5-3-2.5-5a6.5 6.5 0 0 1 13 0c0 2-1 3.8-2.5 5-.7.6-1 1.2-1 2H9c0-.8-.3-1.4-1-2z" />

            {/* Glow rays */}
           
          </svg> Try smart queries like <em>"acne serum under 500"</em> or <em>"moisturizer for dry skin"</em></p>
        </div>
      )}
    </div>
  );
}
