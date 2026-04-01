import { useNavigate, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Heart, User, Headset } from 'lucide-react';

export default function MobileBottomNav({ onWishlistToggle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const active = (path) => location.pathname === path ? 'mob-nav-item active' : 'mob-nav-item';

  return (
    <nav className="mobile-bottom-nav" id="mobileBottomNav">
      <div className={active('/')} id="mobNavHome" onClick={() => navigate('/')}>
        <Home size={22} strokeWidth={1.5} />
        <span className="mob-nav-label">Home</span>
      </div>
      <div className={active('/products')} id="mobNavProducts" onClick={() => navigate('/products')}>
        <LayoutGrid size={22} strokeWidth={1.5} />
        <span className="mob-nav-label">Products</span>
      </div>
      <div className={`${active('/contact')} mob-nav-floating`} id="mobNavContact" onClick={() => navigate('/contact')}>
        <Headset size={26} strokeWidth={1.5} />
        <span className="mob-nav-label">Contact</span>
      </div>
      <div className="mob-nav-item" id="mobNavWishlist" onClick={onWishlistToggle}>
        <Heart size={22} strokeWidth={1.5} />
        <span className="mob-nav-label">Wishlist</span>
      </div>
      <div className={active('/profile')} id="mobNavProfile" onClick={() => navigate('/profile')}>
        <User size={22} strokeWidth={1.5} />
        <span className="mob-nav-label">Profile</span>
      </div>
     
    </nav>
  );
}
