import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { API_URL } from '../config';

const PROMOS = { 'GWEN15': 15, 'BEAUTY10': 10, 'FIRST20': 20 };

function getDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function PaymentModal({ onClose }) {
  const { cart, clearCart, showNotification, showLoader, hideLoader } = useApp();
  const [step, setStep] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [upiId, setUpiId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const mrp = cart.reduce((s, i) => s + ((i.oldPrice || i.price) * i.quantity), 0);
  const savings = mrp - subtotal;
  const delivery = subtotal >= 499 ? 0 : 49;
  const promoAmt = Math.round(subtotal * promoDiscount / 100);
  const total = subtotal - promoAmt + delivery;

  function applyPromo() {
    const code = promoCode.trim().toUpperCase();
    if (PROMOS[code]) {
      setPromoDiscount(PROMOS[code]);
      showNotification(`Promo applied! ${PROMOS[code]}% off ✅`);
    } else {
      setPromoDiscount(0);
      showNotification('Invalid promo code');
    }
  }

  function selectPayment(method) {
    setPaymentMethod(method);
  }

  async function confirmOrder() {
    if (!paymentMethod) { showNotification('Please select a payment method'); return; }
    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    const user = JSON.parse(userStr);

    const orderData = {
      user: user.id || user._id,
      products: cart.map(item => ({ product: item._id, name: item.name, price: item.price, quantity: item.quantity, size: 'M', image: item.images[0] })),
      totalAmount: total,
      shippingAddress: user.address || { city: 'Default', street: 'Default', state: 'Default', pincode: '000000' },
      paymentMethod,
      paymentStatus: 'Pending',
    };

    setConfirmLoading(true);
    showLoader('Processing Payment...');
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const oid = data._id || data.orderId || ('GWN' + Date.now().toString().slice(-6));
        setOrderId(oid);
        setOrderTotal(total);
        clearCart();
        setStep(3);
      } else {
        showNotification('Order failed. Please try again.');
      }
    } catch (e) {
      showNotification('Order Error: ' + e.message);
    } finally {
      hideLoader();
      setConfirmLoading(false);
    }
  }

  return (
    <div className="modal active" id="paymentModal">
      <div style={{ maxWidth: '860px', width: '92%', margin: '0 auto', padding: '2rem 0 5rem' }}>
        <button className="pd-close" onClick={onClose} style={{ marginBottom: '1rem' }}>×</button>

        {/* Stepper */}
        <div id="checkoutStepper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: '3rem' }}>
          {[1, 2].map(n => (
            <>
              <div key={`step${n}`} className={`ck-step${step === n ? ' active' : ''}${step > n ? ' done' : ''}`}>{n}</div>
              <div key={`line${n}`} className={`ck-step-line${step > n ? ' done' : ''}`} />
            </>
          ))}
          <div className={`ck-step${step === 3 ? ' done' : ''}`}>✓</div>
        </div>

        {/* Step 1: Summary */}
        {step === 1 && (
          <div id="ckStep1">
            <h2 style={{ textAlign: 'center', fontSize: '1.8rem', marginBottom: '0.4rem', letterSpacing: '1px' }}>Order Summary</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '2.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Review your bag before placing the order</p>
            <div id="ckItemList" style={{ border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
              {cart.map(item => (
                <div className="ck-item" key={item._id}>
                  <img src={item.images[0]} alt={item.name} />
                  <div>
                    <div className="ck-item-name">{item.name}</div>
                    <div className="ck-item-meta">Qty: {item.quantity} &nbsp;|&nbsp; ₹{item.price} each</div>
                  </div>
                  <div className="ck-item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Promo */}
            <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '1.5rem' }}>
              <input id="promoInput" type="text" placeholder="Promo / Coupon code" value={promoCode}
                onChange={e => setPromoCode(e.target.value)}
                style={{ flex: 1, padding: '0.9rem 1rem', border: '1px solid var(--border)', fontFamily: 'inherit', fontSize: '0.85rem', background: 'transparent', outline: 'none', textTransform: 'uppercase' }} />
              <button onClick={applyPromo} style={{ padding: '0.9rem 1.4rem', background: 'var(--text-main)', color: 'white', border: 'none', cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase' }}>Apply</button>
            </div>

            {/* Pricing */}
            <div id="ckPricing" style={{ border: '1px solid var(--border)', padding: '1.5rem', marginBottom: '2rem' }}>
              <div className="ck-price-row"><span>MRP Total</span><span>₹{mrp.toLocaleString()}</span></div>
              {savings > 0 && <div className="ck-price-row" style={{ color: '#2e7d32' }}><span>Product Discount</span><span>-₹{savings.toLocaleString()}</span></div>}
              {promoAmt > 0 && <div className="ck-price-row" style={{ color: '#2e7d32' }}><span>Promo Discount ({promoDiscount}%)</span><span>-₹{promoAmt.toLocaleString()}</span></div>}
              <div className="ck-price-row"><span>Delivery</span><span>{delivery === 0 ? <span style={{ color: '#2e7d32' }}>FREE</span> : `₹${delivery}`}</span></div>
              <div className="ck-price-row"><span>Total Payable</span><span>₹{total.toLocaleString()}</span></div>
            </div>
            <button className="submit-btn" onClick={() => setStep(2)}>Proceed to Payment →</button>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div id="ckStep2">
            <h2 style={{ textAlign: 'center', fontSize: '1.8rem', marginBottom: '0.4rem', letterSpacing: '1px' }}>Choose Payment</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '2.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Secure &amp; encrypted checkout</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
              {[
                { id: 'COD', icon: '💰', label: 'Cash on Delivery', sub: 'Pay at your door' },
                { id: 'UPI', icon: '⚡', label: 'UPI', sub: 'GPay, PhonePe, Paytm' },
                { id: 'Card', icon: '💳', label: 'Debit / Credit Card', sub: 'Visa, Mastercard, Rupay' },
                { id: 'NetBanking', icon: '🏦', label: 'Net Banking', sub: 'All major banks' },
              ].map(p => (
                <button key={p.id} className={`ck-pay-btn${paymentMethod === p.id ? ' selected' : ''}`} id={`pay-${p.id}`} onClick={() => setPaymentMethod(p.id)}>
                  <span style={{ fontSize: '2rem' }}>{p.icon}</span>
                  <span className="ck-pay-label">{p.label}</span>
                  <span className="ck-pay-sub">{p.sub}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'UPI' && (
              <div id="upiField" style={{ marginBottom: '1.5rem' }}>
                <input type="text" id="upiId" placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)}
                  style={{ width: '100%', padding: '1rem', border: '1px solid var(--border)', fontFamily: 'inherit', fontSize: '0.9rem', background: 'transparent', outline: 'none' }} />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>🔒 256-bit SSL encryption</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>✅ PCI-DSS compliant</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>🔄 7-Day easy returns</span>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginBottom: '1.5rem', textAlign: 'right', fontSize: '1.1rem' }}>
              Amount to pay: <strong id="finalAmtDisplay">₹{total.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: '1rem', background: 'none', border: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px' }}>← Back</button>
              <button className="submit-btn" style={{ flex: 2 }} id="confirmBtn" onClick={confirmOrder} disabled={confirmLoading}>
                {confirmLoading ? 'Processing…' : '🔒 Confirm & Pay'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div id="ckStep3" style={{ display: 'block', textAlign: 'center', padding: '3rem 0' }}>
            <div style={{ fontSize: '4.5rem', marginBottom: '1rem', animation: 'fadeIn 0.6s ease' }}>🎁</div>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.8rem', animation: 'fadeUp 0.6s ease' }}>Order Placed!</h2>
            <p id="ckOrderNum" style={{ fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2rem' }}>Order #{orderId}</p>
            <div id="ckSuccessDetails" style={{ maxWidth: '400px', margin: '0 auto 2.5rem', border: '1px solid var(--border)', padding: '1.5rem', textAlign: 'left', fontSize: '0.85rem' }}>
              <div className="ck-price-row"><span>Payment</span><span>{paymentMethod}</span></div>
              <div className="ck-price-row"><span>Items</span><span>{cart.length}</span></div>
              <div className="ck-price-row"><span>Total Paid</span><span>₹{orderTotal.toLocaleString()}</span></div>
              <div className="ck-price-row"><span>Delivery by</span><span>{getDeliveryDate()}</span></div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '2rem' }}>A confirmation will be sent to your registered email.</p>
            <button className="submit-btn" style={{ maxWidth: '260px', margin: '0 auto' }} onClick={onClose}>Continue Shopping →</button>
          </div>
        )}
      </div>
    </div>
  );
}
