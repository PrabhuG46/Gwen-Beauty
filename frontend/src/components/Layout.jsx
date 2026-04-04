import { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from './Header';
import Footer from './Footer';
import CartSidebar from './CartSidebar';
import WishlistSidebar from './WishlistSidebar';
import ProductModal from './ProductModal';
import PaymentModal from './PaymentModal';
import GlobalLoader from './GlobalLoader';
import MobileBottomNav from './MobileBottomNav';
import { API_URL, G_HEADERS } from '../config';

export default function Layout() {
  const { loaderActive, loaderText, products, setProducts, showLoader, hideLoader, syncWishlist, showNotification } = useApp();
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch products on mount
  useEffect(() => {
    async function fetchProducts() {
      showLoader('Waking up server... This may take up to 45s initially');
      try {
        const res = await fetch(`${API_URL}/products`, { headers: G_HEADERS });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProducts(data);
      } catch (e) {
        console.error('API Error');
      } finally {
        hideLoader();
      }
    }
    fetchProducts();
  }, []);

  // Sync wishlist from server when user token available
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (token) {
      fetch(`${API_URL}/auth/profile`, { headers: { ...G_HEADERS, Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.wishlist) syncWishlist(data.wishlist);
        })
        .catch(() => { });
    }
  }, []);

  // Hide search bar on profile/auth pages
  const isAuthProfile = location.pathname === '/profile' || location.pathname === '/auth';

  return (
    <div className={isAuthProfile ? 'profile-active-search-hide' : ''}>
      <GlobalLoader active={loaderActive} text={loaderText} />
      <Header
        onCartToggle={() => setCartOpen(o => !o)}
        onWishlistToggle={() => setWishlistOpen(o => !o)}
        onProductModal={setSelectedProductId}
      />
      <div style={{ height: '1px', background: 'var(--border)', width: '100%', opacity: 0.6 }} />

      <main>
        <Outlet context={{ onProductModal: setSelectedProductId, onCartToggle: () => setCartOpen(o => !o), onCheckout: () => setPaymentOpen(true) }} />
      </main>

      <Footer />

      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setPaymentOpen(true);
        }}
      />

      <WishlistSidebar
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        onProductModal={setSelectedProductId}
      />

      {selectedProductId && (
        <ProductModal
          productId={selectedProductId}
          onClose={() => setSelectedProductId(null)}
          onCheckout={() => {
            setSelectedProductId(null);
            setTimeout(() => setPaymentOpen(true), 180);
          }}
          onBuyNow={(id) => {
            setSelectedProductId(null);
            const user = localStorage.getItem('user');
            if (!user) {
              sessionStorage.setItem('postLoginAction', 'checkout');
              navigate('/auth');
              showNotification('Please sign in to complete your purchase');
              return;
            }
            setTimeout(() => setPaymentOpen(true), 180);
          }}
        />
      )}

      {paymentOpen && (
        <PaymentModal onClose={() => setPaymentOpen(false)} />
      )}

      <MobileBottomNav
        onWishlistToggle={() => setWishlistOpen(o => !o)}
      />
    </div>
  );
}
