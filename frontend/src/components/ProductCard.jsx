import { useApp } from '../context/AppContext';
import { API_URL } from '../config';
import { Heart } from 'lucide-react';

export default function ProductCard({ product, index, onProductModal }) {
  const { getProductQty, addToCart, updateQuantity, isWishlisted, toggleWishlistItem } = useApp();
  const qty = getProductQty(product._id);
  const inWL = isWishlisted(product._id);
  const delay = (index % 10) * 0.1;

  function handleHeartClick(e) {
    e.stopPropagation();
    toggleWishlistItem(product._id, API_URL);
  }

  function handleAdd(e) {
    e.stopPropagation();
    addToCart(product);
  }

  return (
    <div
      className="product-card"
      onClick={() => onProductModal(product._id)}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="product-image-container">
        <img src={product.images[0]} className="product-image" loading="lazy" alt={product.name} />
        {product.discount ? <div className="sale-badge">-{product.discount}%</div> : null}
        <button
          className={`card-heart${inWL ? ' wishlisted' : ''}`}
          onClick={handleHeartClick}
          title={inWL ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart size={20} fill={inWL ? "currentColor" : "transparent"} strokeWidth={inWL ? 0 : 1.5} color={inWL ? "currentColor" : "currentColor"} />
        </button>
      </div>
      <div className="product-info">
        <div className="product-name">{product.name}</div>
        <div className="product-price">
          <span className="current-price">₹{product.price}</span>
          {product.oldPrice && <span className="old-price">₹{product.oldPrice}</span>}
        </div>
        {qty > 0 ? (
          <div className="grid-qty-control" onClick={e => e.stopPropagation()}>
            <button className="grid-qty-btn" onClick={e => { e.stopPropagation(); updateQuantity(product._id, -1); }}>−</button>
            <span className="grid-qty-value">{qty}</span>
            <button className="grid-qty-btn" onClick={e => { e.stopPropagation(); updateQuantity(product._id, 1); }}>+</button>
          </div>
        ) : (
          <button className="add-to-cart-btn" onClick={handleAdd}>Add</button>
        )}
      </div>
    </div>
  );
}
