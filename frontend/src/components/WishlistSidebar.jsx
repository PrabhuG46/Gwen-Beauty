import { useApp } from '../context/AppContext';
import { API_URL } from '../config';
import { Heart } from 'lucide-react';

export default function WishlistSidebar({ open, onClose, onProductModal }) {
  const { wishlist, setWishlist, products, addToCart, toggleWishlistItem, showNotification } = useApp();

  const items = wishlist.map(id => products.find(p => p._id === id)).filter(Boolean);

  function moveToCart(id) {
    const p = products.find(x => x._id === id);
    if (p) addToCart(p);
    toggleWishlistItem(id, API_URL);
  }

  function moveAllToCart() {
    [...wishlist].forEach(id => {
      const p = products.find(x => x._id === id);
      if (p) addToCart(p);
    });
    setWishlist([]);
    localStorage.setItem('wishlist', '[]');
    showNotification('All items moved to bag!');
  }

  return (
    <div className={`wishlist-sidebar${open ? ' active' : ''}`} id="wishlistSidebar">
      <div className="cart-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Wishlist</h3>
        <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
      </div>
      <div className="wishlist-items" id="wishlistItems">
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', opacity: 0.5 }}>
            <div style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}><Heart size={48} strokeWidth={1} /></div>
            <p style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>Your wishlist is empty</p>
            <p style={{ fontSize: '0.78rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>Tap <Heart size={12} strokeWidth={2} style={{ display: 'inline', verticalAlign: 'middle', margin: '0 2px' }} /> on any product to save it here</p>
          </div>
        ) : items.map(p => (
          <div className="wishlist-item" key={p._id}>
            <img src={p.images[0]} alt={p.name} onClick={() => { onClose(); onProductModal(p._id); }} style={{ cursor: 'pointer' }} />
            <div className="wishlist-item-info">
              <div className="wishlist-item-name">{p.name}</div>
              <div className="wishlist-item-price">
                ₹{p.price.toLocaleString()}
                {p.oldPrice && <span style={{ fontSize: '0.75rem', textDecoration: 'line-through', color: 'var(--text-muted)', marginLeft: '0.4rem' }}>₹{p.oldPrice}</span>}
              </div>
              <div className="wishlist-item-actions">
                <button className="wl-btn" onClick={() => moveToCart(p._id)}>Add to Bag</button>
                <button className="wl-btn-remove" onClick={() => toggleWishlistItem(p._id, API_URL)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <div className="cart-total">
          <button className="submit-btn" onClick={moveAllToCart}>Move All to Bag</button>
        </div>
      )}
    </div>
  );
}
