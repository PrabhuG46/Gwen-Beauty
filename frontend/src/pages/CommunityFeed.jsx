// CommunityFeed.jsx — Feature 10
import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import {
  IconBubbles, IconDrop, IconMoon, IconFlower, IconSparkle,
  IconStar, IconCheck, IconHeart, IconCalendar, IconMessage, IconShoppingBag
} from '../components/Icons';

// SVG-based skin type labels
const SkinIcon = ({ type }) => {
  const map = {
    oily: <><IconBubbles size={12} /> Oily</>,
    dry: <><IconMoon size={12} /> Dry</>,
    combination: <><IconDrop size={12} /> Combination</>,
    sensitive: <><IconFlower size={12} /> Sensitive</>,
    normal: <><IconSparkle size={12} /> Normal</>,
  };
  return map[type] || type;
};

// Star rating component
const StarRating = ({ rating, size = 14 }) => (
  <span style={{ display: 'inline-flex', gap: '1px', alignItems: 'center' }}>
    {[1,2,3,4,5].map(n => (
      <IconStar key={n} size={size} filled={rating >= n} />
    ))}
  </span>
);

export default function CommunityFeed() {
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [commenting, setCommenting] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [form, setForm] = useState({ caption: '', imageUrl: '', usageDuration: '', skinType: '', concern: '', rating: 5, productId: '' });
  const [submitting, setSubmitting] = useState(false);
  const [allProducts, setAllProducts] = useState([]);

  const token = localStorage.getItem('userToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => { fetchFeed(); fetchProducts(); }, [page]);

  async function fetchFeed() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/feed?page=${page}&limit=9`);
      if (res.ok) { const d = await res.json(); setPosts(p => page === 1 ? d.posts : [...p, ...d.posts]); setTotal(d.total); }
    } catch {}
    setLoading(false);
  }

  async function fetchProducts() {
    try {
      const res = await fetch(`${API_URL}/products`);
      if (res.ok) setAllProducts(await res.json());
    } catch {}
  }

  async function submitPost(e) {
    e.preventDefault();
    if (!form.caption || !form.productId) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (res.ok) { setShowForm(false); setForm({ caption: '', imageUrl: '', usageDuration: '', skinType: '', concern: '', rating: 5, productId: '' }); setPage(1); fetchFeed(); }
    } catch {}
    setSubmitting(false);
  }

  async function toggleLike(postId) {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/feed/${postId}/like`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const { likes, liked } = await res.json();
        setPosts(ps => ps.map(p => p._id === postId ? { ...p, likes: Array(likes).fill(null), _liked: liked } : p));
      }
    } catch {}
  }

  async function submitComment(postId) {
    if (!commentText.trim() || !token) return;
    try {
      const res = await fetch(`${API_URL}/feed/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text: commentText }),
      });
      if (res.ok) {
        const { comments } = await res.json();
        setPosts(ps => ps.map(p => p._id === postId ? { ...p, comments } : p));
        setCommentText('');
        setCommenting(null);
      }
    } catch {}
  }

  return (
    <div id="communityFeed" style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 5%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '3px', color: 'var(--text-muted)', border: '1px solid var(--border)', padding: '3px 14px', borderRadius: '50px', display: 'inline-block', marginBottom: '0.5rem' }}>Community</span>
          <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: '2.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Gwen Glows <IconSparkle size={28} color="var(--accent)" />
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0' }}>{total} results shared by our community</p>
        </div>
        {user && (
          <button onClick={() => setShowForm(o => !o)} style={{ padding: '10px 22px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
            {showForm ? '× Cancel' : '+ Share Result'}
          </button>
        )}
      </div>

      {/* Post Form */}
      {showForm && (
        <form onSubmit={submitPost} style={{ background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.5rem', marginBottom: '2rem' }}>
          <h4 style={{ margin: '0 0 1.2rem', fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: '1.4rem' }}>Share Your Glow Story</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Product *</label>
              <select value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', marginTop: '4px' }} required>
                <option value="">Choose product...</option>
                {allProducts.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Skin Type</label>
              <select value={form.skinType} onChange={e => setForm(f => ({ ...f, skinType: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', marginTop: '4px' }}>
                <option value="">Select...</option>
                {['oily', 'dry', 'combination', 'sensitive', 'normal'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Usage Duration</label>
              <input value={form.usageDuration} onChange={e => setForm(f => ({ ...f, usageDuration: e.target.value }))} placeholder="e.g. 4 weeks" style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', marginTop: '4px' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Image URL</label>
              <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', marginTop: '4px' }} />
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Your Story * (max 500 chars)</label>
            <textarea value={form.caption} onChange={e => setForm(f => ({ ...f, caption: e.target.value.slice(0, 500) }))} placeholder="Tell us how this product transformed your skin..." rows={3} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', resize: 'none', marginTop: '4px' }} required />
            <div style={{ textAlign: 'right', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{form.caption.length}/500</div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Rating:</label>
            {[1,2,3,4,5].map(n => (
              <button type="button" key={n} onClick={() => setForm(f => ({ ...f, rating: n }))}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', opacity: form.rating >= n ? 1 : 0.3 }}>
                <IconStar size={18} filled={form.rating >= n} />
              </button>
            ))}
          </div>
          <button type="submit" disabled={submitting} style={{ marginTop: '1rem', width: '100%', padding: '12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.9rem' }}>
            {submitting ? 'Sharing...' : 'Share with the Community'}
          </button>
        </form>
      )}

      {/* Feed Grid */}
      {loading && posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading community stories...</div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <IconFlower size={56} color="var(--border)" />
          </div>
          <p style={{ color: 'var(--text-muted)' }}>No posts yet. Be the first to share your glow!</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.5rem' }}>
            {posts.map(post => (
              <div key={post._id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden', transition: 'box-shadow 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                {post.imageUrl && <img src={post.imageUrl} alt="Result" style={{ width: '100%', height: '200px', objectFit: 'cover' }} />}
                <div style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{post.user?.name || 'Anonymous'}</div>
                      {post.isVerifiedBuyer && (
                        <span style={{ fontSize: '0.65rem', background: '#e8f5e9', color: '#2e7d32', padding: '2px 8px', borderRadius: '20px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <IconCheck size={10} /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {post.rating && <div><StarRating rating={post.rating} size={12} /></div>}
                      <div>{new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                    </div>
                  </div>
                  <p style={{ margin: '0 0 0.6rem', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-main)' }}>{post.caption}</p>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {post.product?.name && (
                      <span style={{ fontSize: '0.65rem', background: '#f5ede9', color: 'var(--accent)', padding: '2px 8px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IconShoppingBag size={10} /> {post.product.name}
                      </span>
                    )}
                    {post.skinType && (
                      <span style={{ fontSize: '0.65rem', background: '#f0f4ff', color: '#3b5bdb', padding: '2px 8px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <SkinIcon type={post.skinType} />
                      </span>
                    )}
                    {post.usageDuration && (
                      <span style={{ fontSize: '0.65rem', background: '#f0f4ff', color: '#5c7cfa', padding: '2px 8px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IconCalendar size={10} /> {post.usageDuration}
                      </span>
                    )}
                  </div>
                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                    <button onClick={() => toggleLike(post._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', color: post._liked ? '#e91e63' : 'var(--text-muted)', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconHeart size={15} filled={post._liked} color={post._liked ? '#e91e63' : 'currentColor'} /> {post.likes?.length || 0}
                    </button>
                    <button onClick={() => setCommenting(commenting === post._id ? null : post._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <IconMessage size={14} /> {post.comments?.length || 0}
                    </button>
                  </div>
                  {/* Comments */}
                  {commenting === post._id && (
                    <div style={{ marginTop: '0.75rem' }}>
                      {(post.comments || []).slice(-2).map((c, i) => (
                        <div key={i} style={{ fontSize: '0.78rem', padding: '4px 0', borderBottom: '1px solid #f5f5f5' }}>
                          <strong>{c.user?.name || 'User'}</strong>: {c.text}
                        </div>
                      ))}
                      {token && (
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Add a comment..." onKeyDown={e => e.key === 'Enter' && submitComment(post._id)} style={{ flex: 1, padding: '6px 10px', border: '1px solid var(--border)', borderRadius: '6px', fontFamily: 'inherit', fontSize: '0.8rem' }} />
                          <button onClick={() => submitComment(post._id)} style={{ padding: '6px 12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'inherit' }}>Post</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {posts.length < total && (
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button onClick={() => setPage(p => p + 1)} style={{ padding: '10px 28px', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', borderRadius: '8px', fontSize: '0.85rem' }}>
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
