import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Header({ onCartToggle, onWishlistToggle, onProductModal }) {
  const { cart, wishlist } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearch, setMobileSearch] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const wishlistCount = wishlist.length;

  function openSearch() {
    setSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery('');
  }

  function handleSearchNav(val) {
    setSearchQuery(val);
    if (val.trim()) {
      navigate(`/products?search=${encodeURIComponent(val.trim())}`);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') closeSearch();
  }

  function toggleMobileMenu() {
    setMenuOpen(o => !o);
  }

  function navTo(path) {
    navigate(path);
    setMenuOpen(false);
  }

  return (
    <>
      <header className="header" id="siteHeader">
        <div className="header-content">
          {/* Logo */}
          <div className="logo" onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' }}>
            <img src="/logog.png" alt="Gwen Beauty Icon" className="header-logo-icon" />
            <img src="/logo.png" alt="Gwen Beauty Text" className="header-logo-text" />
          </div>

          {/* Desktop Nav */}
          <ul className={`nav-menu${menuOpen ? ' active' : ''}`} id="navMenu">
            <button className="menu-close-btn" onClick={toggleMobileMenu}>✕</button>
            <li onClick={() => navTo('/products')}>Shop</li>
            <li onClick={() => navTo('/about')}>About</li>
            <li onClick={() => navTo('/community')}>Community</li>
            <li onClick={() => navTo('/contact')}>Contact</li>
            <li className="mobile-link" onClick={() => { setMenuOpen(false); onWishlistToggle(); }}>Wishlist</li>
            <li className="mobile-link" onClick={() => { setMenuOpen(false); onCartToggle(); }}>Bag</li>
          </ul>

          {/* Header Icons */}
          <div className="header-icons">


            <button className="icon-btn desktop-only" onClick={() => navigate('/profile')} title="Account">
              <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
            <button className="icon-btn desktop-only" onClick={onCartToggle} title="Bag">
              <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M4 9C4 7.89543 4.89543 7 6 7H18C19.1046 7 20 7.89543 20 9V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V9Z" />
              </svg>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            <button className="icon-btn desktop-only" onClick={onWishlistToggle} title="Wishlist" style={{ position: 'relative' }}>
              <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span className={`cart-badge${wishlistCount > 0 ? ' has-items' : ''}`} id="wishlistBadge"
                style={{ background: '#e91e63', display: wishlistCount > 0 ? 'flex' : 'none' }}>
                {wishlistCount}
              </span>
            </button>

            {/* Mobile bag icon */}
            <button className="icon-btn hamburger-btn" onClick={onCartToggle} title="Bag" style={{ position: 'relative', padding: '6px' }}>
              <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7M4 9C4 7.89543 4.89543 7 6 7H18C19.1046 7 20 7.89543 20 9V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V9Z" />
              </svg>
              {cartCount > 0 && <span className="cart-badge" id="mobileCartBadge">{cartCount}</span>}
            </button>




          </div>
        </div>
      </header>





    </>
  );
}
