import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('wishlist') || '[]'));
  const [products, setProducts] = useState([]);
  const [loaderText, setLoaderText] = useState('');
  const [loaderActive, setLoaderActive] = useState(false);

  const showLoader = useCallback((text = 'Loading...') => {
    setLoaderText(text);
    setLoaderActive(true);
  }, []);

  const hideLoader = useCallback(() => {
    setLoaderActive(false);
  }, []);

  const showNotification = useCallback((msg, duration = 2500) => {
    const isWarning = msg && msg.startsWith('⚠️');
    const toast = document.createElement('div');
    toast.style.cssText = [
      'position:fixed',
      'bottom:28px',
      'left:50%',
      'transform:translateX(-50%)',
      isWarning
        ? 'background:#7c3d12; border:1.5px solid #d97706; max-width:480px; font-size:0.85rem; padding:14px 28px; text-align:center; line-height:1.6;'
        : 'background:var(--text-main); padding:12px 24px; font-size:0.8rem;',
      'color:white',
      'border-radius:4px',
      'z-index:9999',
      'animation: fadeUp 0.3s ease',
      'box-shadow:0 4px 20px rgba(0,0,0,0.4)',
      'white-space:pre-wrap',
      'width:max-content',
    ].join(';');
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%, 10px)';
      toast.style.transition = 'all 0.4s ease';
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }, []);

  // Cart helpers
  const getProductQty = useCallback((id) => {
    const item = cart.find(i => i._id === id);
    return item ? item.quantity : 0;
  }, [cart]);

  const addToCart = useCallback((product) => {
    setCart(prev => {
      const exists = prev.find(i => i._id === product._id);
      if (exists) return prev.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId, change) => {
    setCart(prev => {
      const updated = prev.map(i => i._id === productId ? { ...i, quantity: i.quantity + change } : i);
      return updated.filter(i => i.quantity > 0);
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // Wishlist helpers
  const isWishlisted = useCallback((id) => wishlist.includes(id), [wishlist]);

  const toggleWishlistItem = useCallback(async (id, apiUrl) => {
    const idx = wishlist.indexOf(id);
    let newWishlist;
    if (idx === -1) {
      newWishlist = [...wishlist, id];
      showNotification('Added to Wishlist ♥');
    } else {
      newWishlist = wishlist.filter(w => w !== id);
      showNotification('Removed from Wishlist');
    }
    setWishlist(newWishlist);
    localStorage.setItem('wishlist', JSON.stringify(newWishlist));

    const token = localStorage.getItem('userToken');
    if (token && apiUrl) {
      try {
        await fetch(`${apiUrl}/auth/wishlist/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ productId: id })
        });
      } catch (e) { /* silent */ }
    }
  }, [wishlist, showNotification]);

  const syncWishlist = useCallback((serverWishlist) => {
    const ids = serverWishlist.map(p => typeof p === 'object' ? p._id : p);
    setWishlist(ids);
    localStorage.setItem('wishlist', JSON.stringify(ids));
  }, []);

  return (
    <AppContext.Provider value={{
      cart, setCart,
      wishlist, setWishlist,
      products, setProducts,
      loaderText, loaderActive,
      showLoader, hideLoader,
      showNotification,
      getProductQty,
      addToCart, updateQuantity, clearCart,
      isWishlisted, toggleWishlistItem, syncWishlist,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
