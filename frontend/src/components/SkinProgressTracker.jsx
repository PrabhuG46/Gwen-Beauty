// SkinProgressTracker.jsx — Feature 5
import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { IconCamera, IconFlower, IconStar, IconCircle, IconLeaf } from './Icons';

const GRADIENTS = [
  '#F2EAF3', '#F6EFF6', '#FDF8FE',
];

export default function SkinProgressTracker({ userId, token }) {
  const [entries, setEntries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [form, setForm] = useState({ week: '', imageUrl: '', notes: '', metrics: { acneCount: 0, hydrationLevel: 5, overallRating: 5 } });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [compareA, setCompareA] = useState(null);
  const [compareB, setCompareB] = useState(null);

  useEffect(() => { fetchEntries(); }, []);

  async function fetchEntries() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/progress/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setEntries(await res.json());
    } catch {}
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.week) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (res.ok) { await fetchEntries(); setShowForm(false); setForm({ week: '', imageUrl: '', notes: '', metrics: { acneCount: 0, hydrationLevel: 5, overallRating: 5 } }); }
    } catch {}
    setSubmitting(false);
  }

  async function deleteEntry(id) {
    await fetch(`${API_URL}/progress/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    fetchEntries();
  }

  const latestEntry = entries[entries.length - 1];
  const firstEntry = entries[0];

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconLeaf size={18} color="var(--accent)" /> Skin Progress Tracker
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{entries.length} week{entries.length !== 1 ? 's' : ''} logged</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {entries.length >= 2 && (
            <button onClick={() => setCompareMode(m => !m)} style={{ padding: '6px 14px', fontSize: '0.75rem', fontFamily: 'inherit', border: '1px solid var(--accent)', background: compareMode ? 'var(--accent)' : 'transparent', color: compareMode ? '#fff' : 'var(--accent)', cursor: 'pointer', borderRadius: '6px' }}>
              {compareMode ? 'Timeline' : 'Compare'}
            </button>
          )}
          <button onClick={() => setShowForm(f => !f)} style={{ padding: '6px 14px', fontSize: '0.75rem', fontFamily: 'inherit', background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '6px' }}>
            + Log Week
          </button>
        </div>
      </div>

      {/* Log Form */}
      {showForm && (
        <form onSubmit={handleSubmit} style={{ background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Week #</label>
              <input type="number" min="1" value={form.week} onChange={e => setForm(f => ({ ...f, week: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', marginTop: '4px', fontFamily: 'inherit' }} required />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Image URL (optional)</label>
              <input type="url" placeholder="https://..." value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', marginTop: '4px', fontFamily: 'inherit' }} />
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="How does your skin feel this week?" style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', marginTop: '4px', height: '80px', resize: 'none', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            {[['Acne Count', 'acneCount', 0, 50], ['Hydration (0-10)', 'hydrationLevel', 0, 10], ['Rating (1-10)', 'overallRating', 1, 10]].map(([label, key, min, max]) => (
              <div key={key}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</label>
                <input type="number" min={min} max={max} value={form.metrics[key]} onChange={e => setForm(f => ({ ...f, metrics: { ...f.metrics, [key]: Number(e.target.value) } }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', marginTop: '4px', fontFamily: 'inherit' }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.2rem' }}>
            <button type="submit" disabled={submitting} style={{ flex: 1, padding: '10px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>{submitting ? 'Saving...' : 'Save Entry'}</button>
            <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Loading progress...</p>}

      {/* Compare Mode */}
      {compareMode && entries.length >= 2 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '1rem', alignItems: 'center' }}>
            {[{ label: 'Before', entry: compareA || firstEntry }, { label: 'After', entry: compareB || latestEntry }].map(({ label, entry }, i) => (
              <div key={i} style={{ background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{label} — Week {entry?.week}</div>
                {entry?.imageUrl ? <img src={entry.imageUrl} alt={label} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px' }} /> : <div style={{ height: '160px', background: '#EFE7F0', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconFlower size={40} color="var(--border)" /></div>}
                <p style={{ fontSize: '0.8rem', margin: '0.5rem 0 0', color: 'var(--text-muted)' }}>{entry?.notes || 'No notes'}</p>
              </div>
            ))}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem' }}>→</div>
              {compareA && compareB && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  {(compareB.metrics?.acneCount < compareA.metrics?.acneCount) ? `🎉 -${compareA.metrics.acneCount - compareB.metrics.acneCount} spots` : ''}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {entries.map(e => (
              <button key={e._id} onClick={() => !compareA ? setCompareA(e) : setCompareB(e)} style={{ padding: '4px 10px', fontSize: '0.75rem', background: (compareA?._id === e._id || compareB?._id === e._id) ? 'var(--accent)' : 'transparent', color: (compareA?._id === e._id || compareB?._id === e._id) ? '#fff' : 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit' }}>
                Week {e.week}
              </button>
            ))}
            <button onClick={() => { setCompareA(null); setCompareB(null); }} style={{ padding: '4px 10px', fontSize: '0.75rem', border: '1px solid #ccc', background: 'transparent', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>
          </div>
        </div>
      )}

      {/* Timeline */}
      {!compareMode && (
        entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: '#faf9f6', borderRadius: '12px', border: '1px dashed var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}><IconCamera size={40} color="var(--border)" /></div>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Start logging your weekly skin progress.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
            {entries.map((entry, idx) => (
              <div key={entry._id} style={{ background: GRADIENTS[idx % 3], border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
                {entry.imageUrl ? <img src={entry.imageUrl} alt={`Week ${entry.week}`} style={{ width: '100%', height: '130px', objectFit: 'cover' }} /> : <div style={{ height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#EFE7F0' }}><IconFlower size={36} color="var(--border)" /></div>}
                <div style={{ padding: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Week {entry.week}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}><IconStar size={10} filled={true} /> {entry.metrics?.overallRating}/10</span>
                  </div>
                  {entry.metrics?.acneCount > 0 && <div style={{ fontSize: '0.72rem', color: '#e65100', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}><IconCircle size={8} color="#e65100" /> {entry.metrics.acneCount} spots</div>}
                  {entry.notes && <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '4px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.notes}</p>}
                  <button onClick={() => deleteEntry(entry._id)} style={{ marginTop: '0.5rem', fontSize: '0.65rem', background: 'none', border: 'none', color: '#c00', cursor: 'pointer', fontFamily: 'inherit' }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
