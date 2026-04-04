import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { API_URL, G_HEADERS } from '../config';
import { Heart } from 'lucide-react';
import DupeFinder from './DupeFinder';

function starsHTML(rating, size = '1rem') {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const stars = [];
  for (let i = 0; i < full; i++) stars.push(<span key={`f${i}`} style={{ color: '#f5a623', fontSize: size }}>★</span>);
  if (half) stars.push(<span key="h" style={{ color: '#f5a623', fontSize: size }}>☆</span>);
  for (let i = full + half; i < 5; i++) stars.push(<span key={`e${i}`} style={{ color: '#ddd', fontSize: size }}>★</span>);
  return stars;
}

function getDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function ProductModal({ productId, onClose, onBuyNow }) {
  const { products, getProductQty, addToCart, updateQuantity, isWishlisted, toggleWishlistItem, showNotification, showLoader, hideLoader } = useApp();
  const [activeTab, setActiveTab] = useState('desc');
  const [mainImg, setMainImg] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  // Subscription state
  const [subOpen, setSubOpen] = useState(false);
  const [subFreq, setSubFreq] = useState('monthly');
  const [subQty, setSubQty] = useState(1);
  const [subLoading, setSubLoading] = useState(false);
  const [subSuccess, setSubSuccess] = useState(false);

  async function handleSubscribe() {
    const token = localStorage.getItem('userToken');
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    if (!u || !token) { showNotification('Please sign in to subscribe.'); return; }
    setSubLoading(true);
    try {
      const res = await fetch(`${API_URL}/subscription`, {
        method: 'POST',
        headers: { ...G_HEADERS, Authorization: `Bearer ${token}` },
        body: JSON.stringify({ productId, frequency: subFreq, quantity: subQty }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubSuccess(true);
        showNotification('✅ Subscribed! View it in your Profile → Subscriptions.');
        setSubOpen(false);
      } else {
        showNotification(data.message || 'Failed to subscribe.');
      }
    } catch { showNotification('Connection error.'); }
    setSubLoading(false);
  }

  const product = products.find(p => p._id === productId);
  const qty = product ? getProductQty(product._id) : 0;
  const inWL = product ? isWishlisted(product._id) : false;
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (product) {
      setMainImg(product.images[0]);
      setActiveTab('desc');
      setRating(0);
      setReviewTitle('');
      setReviewBody('');
      setSubOpen(false);
      setSubSuccess(false);
      setSubFreq('monthly');
      setSubQty(1);
      loadReviews();
    }
  }, [productId]);

  async function loadReviews() {
    try {
      const res = await fetch(`${API_URL}/reviews/${productId}`, { headers: G_HEADERS });
      const data = await res.json();
      setReviews(data);
    } catch {
      setReviews(null);
    }
  }

  async function submitReview() {
    if (!user) { showNotification('Please sign in to review.'); return; }
    const token = localStorage.getItem('userToken');
    if (!rating) { showNotification('Please select a star rating.'); return; }
    if (!reviewTitle) { showNotification('Please add a review title.'); return; }
    if (!reviewBody) { showNotification('Please write your review.'); return; }
    showLoader('Submitting Review...');
    try {
      const res = await fetch(`${API_URL}/reviews/${productId}`, {
        method: 'POST',
        headers: { ...G_HEADERS, Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating, title: reviewTitle, comment: reviewBody }),
      });
      const data = await res.json();
      showNotification(data.message || 'Review submitted!');
      if (res.ok) { loadReviews(); setRating(0); setReviewTitle(''); setReviewBody(''); }
    } catch { showNotification('Error submitting review.'); }
    finally { hideLoader(); }
  }

  async function markHelpful(reviewId) {
    try {
      const res = await fetch(`${API_URL}/reviews/${productId}/helpful/${reviewId}`, { method: 'POST' });
      const data = await res.json();
      setReviews(prev => ({
        ...prev,
        reviews: prev.reviews.map(r => r._id === reviewId ? { ...r, helpful: data.helpful } : r)
      }));
    } catch { }
  }

  if (!product) return null;

  const saving = product.oldPrice ? product.oldPrice - product.price : 0;
  const related = products.filter(p => p.category === product.category && p._id !== productId).slice(0, 6);
  const highlights = [
    'Premium quality ingredients',
    'Dermatologically tested',
    'Cruelty-free & vegan formula',
    `Category: ${product.category}`,
    product.discount ? `${product.discount}% off — Limited time offer` : 'Best seller in category',
    'Suitable for all skin types',
  ];

  return (
    <div className="modal active" id="productModal" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ maxWidth: '1200px', width: '92%', margin: '0 auto', padding: '1.5rem 0 4rem' }}>
        <button className="pd-close" onClick={onClose}>✕</button>
        <div id="productDetail">
          <div className="pd-layout">
            {/* Gallery */}
            <div className="pd-gallery">
              <img id="pdMainImg" src={mainImg} className="pd-main-img" alt={product.name} />
              <div className="pd-thumbs">
                {product.images.map((img, i) => (
                  <img key={i} src={img} className={`pd-thumb${mainImg === img ? ' active' : ''}`}
                    onClick={() => setMainImg(img)} alt="" />
                ))}
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="pd-badge-row">
                <span className="pd-cat-badge">{product.category}</span>
                {product.featured && <span className="pd-cat-badge" style={{ background: '#2c2c2c', color: '#f4f0eb', borderColor: '#2c2c2c' }}>Featured</span>}
              </div>
              <h1 className="pd-title">{product.name}</h1>

              <div className="pd-stars" id="pdStarsMini">
                {reviews ? (
                  <>{starsHTML(reviews.avg, '1rem')} <strong>{reviews.avg}</strong> <span style={{ color: 'var(--text-muted)' }}>({reviews.total} ratings)</span></>
                ) : <span style={{ color: '#ccc', fontSize: '0.85rem' }}>Loading ratings…</span>}
              </div>

              <div className="pd-price-row">
                <span className="pd-price">₹{product.price.toLocaleString()}</span>
                {product.oldPrice && <span className="pd-old-price">₹{product.oldPrice.toLocaleString()}</span>}
                {product.discount && <span className="pd-discount-badge">{product.discount}% OFF</span>}
              </div>
              {saving > 0 && <p className="pd-saving">You save ₹{saving.toLocaleString()} on this order</p>}

              {/* Offers */}
              <div className="pd-offers">
                <div className="pd-offers-title">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '5px' }}>
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                  Available Offers
                </div>
                <div className="pd-offer-item"><span className="pd-offer-tag">BANK</span>10% instant discount with HDFC Credit Card</div>
                <div className="pd-offer-item"><span className="pd-offer-tag">CODE</span>Use code <b>GWEN15</b> for extra 15% off</div>
                <div className="pd-offer-item"><span className="pd-offer-tag">EMI</span>No-cost EMI available from ₹{Math.round(product.price / 6)}/month</div>
              </div>

              {/* Trust Badges */}
              <div className="pd-trust">
                {[
                  { icon: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-4" /></>, label: '7 Day Returns', sub: 'Easy returns & refunds' },
                  { icon: <><rect x="1" y="3" width="15" height="13" rx="1" /><path d="M16 8h4l3 5v3h-7V8z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>, label: 'Free Delivery', sub: 'On orders above ₹499' },
                  { icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />, label: '100% Genuine', sub: 'Verified authentic product' },
                  { icon: <><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></>, label: 'Secure Payment', sub: 'UPI, Cards & COD' },
                ].map(b => (
                  <div className="pd-trust-item" key={b.label}>
                    <span className="pd-trust-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{b.icon}</svg></span>
                    <div><span className="pd-trust-label">{b.label}</span><span className="pd-trust-sub">{b.sub}</span></div>
                  </div>
                ))}
              </div>

              {/* Delivery */}
              <div className="pd-delivery">
                <div className="pd-delivery-row">
                  <span className="pd-delivery-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10H3M16 18h2a2 2 0 0 0 2-2v-4l-3-4H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg></span>
                  <span>Estimated Delivery: <b>{getDeliveryDate()}</b></span>
                </div>
                <div className="pd-delivery-row">
                  <span className="pd-delivery-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg></span>
                  <span>Cash on Delivery Available</span>
                </div>
                <div className="pd-delivery-row">
                  <span className="pd-delivery-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg></span>
                  <span>Sold by <b>Gwen Beauty Studio</b></span>
                </div>
              </div>

              {/* Actions */}
              <div className="pd-actions" id={`pdActions-${productId}`}>
                {qty > 0 ? (
                  <>
                    <div className="qty-control" style={{ flex: 1, maxWidth: '200px' }}>
                      <button className="qty-btn" onClick={() => updateQuantity(product._id, -1)} style={{ padding: '1rem' }}>−</button>
                      <span className="qty-value" style={{ fontSize: '1rem' }}>{qty}</span>
                      <button className="qty-btn" onClick={() => updateQuantity(product._id, 1)} style={{ padding: '1rem' }}>+</button>
                    </div>
                    <button className="pd-btn-buy" onClick={() => onBuyNow(product._id)}>⚡ Buy Now</button>
                  </>
                ) : (
                  <>
                    <button className="pd-btn-cart" onClick={() => addToCart(product)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '5px' }}>
                        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
                      </svg>
                      Add to Bag
                    </button>
                    <button className="pd-btn-buy" onClick={() => { addToCart(product); onBuyNow(product._id); }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '5px' }}><polyline points="13 17 18 12 13 7" /><polyline points="6 17 11 12 6 7" /></svg>
                      Buy Now
                    </button>
                  </>
                )}
                <button
                  className={`pd-btn-wish${inWL ? ' wishlisted' : ''}`}
                  title="Wishlist"
                  onClick={() => toggleWishlistItem(product._id, API_URL)}
                  style={inWL ? { color: '#e91e63', borderColor: '#e91e63' } : {}}
                ><Heart size={20} fill={inWL ? "currentColor" : "transparent"} strokeWidth={inWL ? 0 : 1.5} color={inWL ? "currentColor" : "currentColor"} style={{ display: 'inline-block', verticalAlign: 'middle' }} /></button>
              </div>

              {/* ── Subscribe & Save ── */}
              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                {subSuccess ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#f0faf2', border: '1px solid #a5d6a7', borderRadius: '8px', fontSize: '0.82rem', color: '#2e7d32' }}>
                    <span>✅</span>
                    <span>Subscribed! <a href="/profile" onClick={onClose} style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}>View in Profile → Subscriptions</a></span>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => setSubOpen(o => !o)}
                      style={{ width: '100%', padding: '10px 16px', background: subOpen ? 'var(--pink-light)' : 'transparent', border: '1.5px solid var(--accent)', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.82rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.2s' }}
                    >
                      <span>🔄 Subscribe &amp; Save</span>
                      <span style={{ fontSize: '0.7rem', background: '#f4eaf5', padding: '2px 8px', borderRadius: '20px' }}>Auto-Replenish</span>
                    </button>
                    {subOpen && (
                      <div style={{ marginTop: '0.75rem', padding: '1rem', background: '#faf9f6', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <div style={{ flex: 1, minWidth: '140px' }}>
                            <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>Frequency</label>
                            <select value={subFreq} onChange={e => setSubFreq(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontFamily: 'inherit', fontSize: '0.82rem', background: '#fff' }}>
                              <option value="monthly">Every Month</option>
                              <option value="2months">Every 2 Months</option>
                              <option value="3months">Every 3 Months</option>
                            </select>
                          </div>
                          <div style={{ width: '80px' }}>
                            <label style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>Qty</label>
                            <input type="number" min="1" max="10" value={subQty} onChange={e => setSubQty(Number(e.target.value))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontFamily: 'inherit', fontSize: '0.82rem' }} />
                          </div>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Never run out — we'll auto-schedule your next refill. Cancel anytime from your profile.</p>
                        <button onClick={handleSubscribe} disabled={subLoading} style={{ padding: '10px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: '0.85rem', opacity: subLoading ? 0.7 : 1 }}>
                          {subLoading ? 'Subscribing...' : `Confirm Subscription — ₹${product.price} × ${subQty}`}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
              <DupeFinder productId={product._id} />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
              </p>

              {/* ── Recent Reviews Preview ── */}
              {reviews?.reviews?.length > 0 && (
                <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0 }}>Recent Reviews</h3>
                    <button 
                      onClick={() => setActiveTab('reviews')}
                      style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                    >
                      View All ({reviews.total})
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {reviews.reviews.slice(0, 2).map((r) => (
                      <div key={r._id} style={{ padding: '12px', background: '#faf9f6', borderRadius: '8px', border: '1px solid #f0f0f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{r.userName}</span>
                          <span style={{ fontSize: '0.75rem', color: '#ff9800' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                        </div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '2px' }}>{r.title}</div>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="pd-tabs">
            <div className="pd-tab-btns">
              {['desc', 'details', 'reviews', 'related'].map(tab => (
                <button key={tab} className={`pd-tab-btn${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>
                  {tab === 'desc' ? 'Description' : tab === 'details' ? 'Details & Highlights' : tab === 'reviews' ? `Reviews ${reviews ? `(${reviews.total})` : ''}` : 'Similar Products'}
                </button>
              ))}
            </div>

            <div className={`pd-tab-panel${activeTab === 'desc' ? ' active' : ''}`} id="pd-desc">
              <p style={{ lineHeight: 2, color: 'var(--text-muted)', fontSize: '0.95rem' }}>{product.description}</p>
            </div>

            <div className={`pd-tab-panel${activeTab === 'details' ? ' active' : ''}`} id="pd-details">
              <h3 style={{ marginBottom: '1.5rem' }}>Product Highlights</h3>
              <ul className="pd-highlights">{highlights.map(h => <li key={h}>{h}</li>)}</ul>
              <h3 style={{ margin: '2rem 0 1rem' }}>Specifications</h3>
              <table className="pd-spec-table">
                <tbody>
                  {[['Brand', 'Gwen Beauty Studio'], ['Category', product.category], ['MRP', `₹${product.oldPrice || product.price}`], ['Discount', product.discount ? `${product.discount}%` : 'N/A'], ['Stock', `${product.stock} units`], ['Return Policy', '7 Days Easy Return'], ['Warranty', 'Manufacturer Warranty'], ['Country of Origin', 'India']].map(([k, v]) => (
                    <tr key={k}><td>{k}</td><td>{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={`pd-tab-panel${activeTab === 'reviews' ? ' active' : ''}`} id="pd-reviews">
              <div id="pdReviewsContent">
                {!reviews ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Loading reviews…</p> : (
                  <>
                    <div className="pd-review-summary">
                      <div className="pd-big-rating">
                        <div className="pd-big-num">{reviews.avg || '—'}</div>
                        <div className="pd-big-stars">{starsHTML(reviews.avg, '1.4rem')}</div>
                        <div className="pd-big-count">{reviews.total} ratings</div>
                      </div>
                      <div className="pd-rating-bars">
                        {reviews.dist?.map(d => (
                          <div className="pd-bar-row" key={d.star}>
                            <span style={{ width: '30px', textAlign: 'right' }}>{d.star}★</span>
                            <div className="pd-bar-track"><div className="pd-bar-fill" style={{ width: `${d.pct}%` }} /></div>
                            <span style={{ width: '28px' }}>{d.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {reviews.reviews?.length ? reviews.reviews.map(r => (
                      <div className="pd-review-card" key={r._id}>
                        <div className="pd-review-header">
                          <div><div className="pd-reviewer">{r.userName}</div>{r.verified && <div className="pd-verified">✔ Verified Purchase</div>}<div>{starsHTML(r.rating, '0.9rem')}</div></div>
                          <div className="pd-review-date">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                        </div>
                        <div className="pd-review-title">{r.title}</div>
                        <div className="pd-review-body">{r.comment}</div>
                        <div className="pd-helpful">Was this helpful? <button onClick={() => markHelpful(r._id)}>👍 Helpful ({r.helpful})</button></div>
                      </div>
                    )) : <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: '1rem 0' }}>No reviews yet. Be the first!</p>}
                  </>
                )}
              </div>
              {user ? (
                <div className="pd-write-review">
                  <h3 style={{ marginBottom: '1rem' }}>Write a Review</h3>
                  <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Rating</label>
                  <div className="pd-star-select" id="pdStarPicker">
                    {[1, 2, 3, 4, 5].map(n => (
                      <span key={n} className={n <= (hoverRating || rating) ? 'on' : ''} onClick={() => setRating(n)} onMouseEnter={() => setHoverRating(n)} onMouseLeave={() => setHoverRating(0)}>★</span>
                    ))}
                  </div>
                  <div className="form-group" style={{ marginBottom: '0.8rem' }}>
                    <label>Review Title</label>
                    <input type="text" id="pdRevTitle" placeholder="Summarise your experience" value={reviewTitle} onChange={e => setReviewTitle(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Your Review</label>
                    <textarea id="pdRevBody" rows="4" style={{ resize: 'none' }} placeholder="Tell others what you think…" value={reviewBody} onChange={e => setReviewBody(e.target.value)} />
                  </div>
                  <button className="submit-btn" style={{ maxWidth: '200px' }} onClick={submitReview}>Submit Review</button>
                </div>
              ) : (
                <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <a href="/auth" style={{ color: 'var(--text-main)' }}>Sign in</a> to write a review.
                </p>
              )}
            </div>

            <div className={`pd-tab-panel${activeTab === 'related' ? ' active' : ''}`} id="pd-related">
              {related.length ? (
                <div className="pd-related-grid">
                  {related.map(p => (
                    <div className="pd-related-card" key={p._id} onClick={() => { /* reopen modal */ window.location.hash = p._id; }}>
                      <img src={p.images[0]} alt={p.name} loading="lazy" />
                      <div className="pd-related-info">
                        <div className="pd-related-name">{p.name}</div>
                        <div className="pd-related-price">₹{p.price}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p style={{ color: 'var(--text-muted)' }}>No similar products found.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
