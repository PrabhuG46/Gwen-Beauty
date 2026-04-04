// RoutineCheckout.jsx — Feature 13
import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { IconBubbles, IconDrop, IconSparkle, IconLotion, IconSun, IconShoppingBag } from './Icons';

const STEP_ICONS = {
  cleanser: <IconBubbles size={18} color="var(--accent)" />,
  toner: <IconDrop size={18} color="var(--accent)" />,
  serum: <IconSparkle size={18} color="var(--accent)" />,
  moisturizer: <IconLotion size={18} color="var(--accent)" />,
  sunscreen: <IconSun size={18} color="var(--accent)" />,
};
const STEP_ORDER = ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen'];

export default function RoutineCheckout({ onAddAllToCart, onProductModal }) {
  const [routine, setRoutine] = useState({});
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/routine`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.routine) setRoutine(d.routine); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const products = STEP_ORDER.map(step => routine[step]).filter(Boolean);
  const total = products.reduce((sum, p) => sum + (p?.price || 0), 0);

  async function handleAddAll() {
    setAdding(true);
    for (const p of products) {
      await onAddAllToCart?.(p);
    }
    setAdding(false);
  }

  if (loading || products.length === 0) return null;

  return (
    <div style={{ marginTop: '1.5rem', background: 'linear-gradient(135deg, #FDF8FE, #F6EFF6)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
      <button onClick={() => setOpen(o => !o)} style={{ width: '100%', padding: '1rem 1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}><IconSparkle size={16} color="var(--accent)" /> Complete Skincare Routine</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{products.length} products • Total ₹{total}</div>
        </div>
        <div style={{ fontSize: '1rem', color: 'var(--text-muted)', transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>▼</div>
      </button>

      {open && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
            {STEP_ORDER.filter(s => routine[s]).map((step, idx) => {
              const p = routine[step];
              return (
                <div 
                  key={step} 
                  onClick={() => onProductModal?.(p._id)}
                  className="routine-step-row"
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem', 
                    background: '#fff', 
                    borderRadius: '8px', 
                    padding: '0.6rem 0.8rem', 
                    border: '1px solid var(--border)', 
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ width: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{STEP_ICONS[step]}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Step {idx + 1} — {step}</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>₹{p.price}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Routine Total</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent)' }}>₹{total}</div>
            </div>
            <button onClick={handleAddAll} disabled={adding} style={{ padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: adding ? 'wait' : 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <IconShoppingBag size={16} color="#fff" /> {adding ? 'Adding...' : 'Buy Full Routine'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
