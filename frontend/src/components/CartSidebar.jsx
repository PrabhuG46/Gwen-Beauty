import { useApp } from '../context/AppContext';

export default function CartSidebar({ open, onClose, onCheckout }) {
  const { cart, updateQuantity, showNotification } = useApp();
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  function proceedToCheckout() {
    if (cart.length === 0) { showNotification('Your bag is empty'); return; }
    const user = localStorage.getItem('user');
    if (!user) { showNotification('Please sign in to checkout'); return; }
    onCheckout();
  }

  return (
    <div className={`cart-sidebar${open ? ' active' : ''}`} id="cartSidebar">
      <div className="cart-header">
        <h3>Shopping Bag</h3>
        <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
      </div>
      <div className="cart-items" id="cartItems">
        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', opacity: 0.5, fontStyle: 'italic' }}>
            Your bag is currently empty
          </div>
        ) : cart.map((item) => (
          <div className="cart-item" key={item._id}>
            <img src={item.images[0]} alt={item.name} />
            <div className="cart-item-details">
              <div className="cart-item-name">{item.name}</div>
              <div className="cart-item-price">₹{item.price}</div>
              <div className="cart-item-controls">
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => updateQuantity(item._id, -1)}>−</button>
                  <span className="qty-value">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQuantity(item._id, 1)}>+</button>
                </div>
                <span className="remove-link" onClick={() => updateQuantity(item._id, -item.quantity)}>Remove</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="cart-total">
        <div className="cart-total-row">
          <span>Total</span>
          <span id="cartTotalDisplay">₹{total}</span>
        </div>
        <button className="submit-btn" onClick={proceedToCheckout}>Checkout</button>
      </div>
    </div>
  );
}
