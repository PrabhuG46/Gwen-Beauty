import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { IconUser, IconCamera, IconRefresh, IconBox, IconHeart, IconMicroscope, IconCloud, IconSparkle } from '../components/Icons';
import ProductCard from '../components/ProductCard';
import { API_URL } from '../config';
import SkinProgressTracker from '../components/SkinProgressTracker';
import SubscriptionPanel from '../components/SubscriptionPanel';
import PersonalizedOffers from '../components/PersonalizedOffers';
import WeatherSync from '../components/WeatherSync';
import { ProductVerifier, IngredientComparison } from '../components/ProductUtilities';

/* ─── Password eye icons ─── */
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/* ════════════════════════════════════════════
   AUTH PANEL (Full flow merged here)
════════════════════════════════════════════ */
function AuthPanel({ onLogin, initialMode = 'login', initialEmail = '' }) {
  // mode: 'login' | 'signup' | 'forgot' | 'verify-otp' | 'reset-password'
  const [mode, setMode] = useState(initialMode);
  const { showLoader, hideLoader, showNotification } = useApp();

  // Shared fields
  const [showPass, setShowPass] = useState(false);

  // Login fields
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupAddress, setSignupAddress] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [consent, setConsent] = useState(false);

  // Forgot Password / Reset / OTP fields
  const [fpEmail, setFpEmail] = useState(initialEmail);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins
  const [otpExpired, setOtpExpired] = useState(false);
  const [otpStartTime, setOtpStartTime] = useState(null);
  const [confirmedOtp, setConfirmedOtp] = useState(''); // Stores verified OTP digits as string
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const inputRefs = useRef([]);

  /* ── OTP Countdown ── */
  useEffect(() => {
    if (mode !== 'verify-otp' || !otpStartTime) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - otpStartTime) / 1000);
      const remaining = 300 - elapsed;
      if (remaining <= 0) {
        setTimeLeft(0);
        setOtpExpired(true);
        clearInterval(interval);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, otpStartTime]);

  /* ── Mode Transitions ── */
  function goMode(m) {
    setMode(m);
    setShowPass(false);
  }

  async function handleLogin() {
    if (!loginPhone || !loginPassword) { showNotification('Phone and password are required.'); return; }
    if (loginPhone.length !== 10) { showNotification('Enter a 10-digit phone number.'); return; }
    showLoader('Signing in...');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: loginPhone, password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.token) localStorage.setItem('userToken', data.token);
        showNotification(`Welcome back, ${data.user.name.split(' ')[0]}!`);
        onLogin(data.user);
      } else {
        showNotification(data.message || 'Login failed.');
      }
    } catch { showNotification('Connection error.'); } finally { hideLoader(); }
  }

  async function handleSignup() {
    if (!signupName || !signupEmail || !signupPhone || !signupPassword) { showNotification('All fields are mandatory.'); return; }
    if (!consent) { showNotification('Please accept the consent checkbox.'); return; }
    if (signupPassword.length < 6) { showNotification('Password must be at least 6 characters.'); return; }
    if (signupPhone.length !== 10) { showNotification('Phone must be 10 digits.'); return; }
    showLoader('Creating Account...');
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupName, email: signupEmail, phone: signupPhone, address: signupAddress, password: signupPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.token) localStorage.setItem('userToken', data.token);
        showNotification('Account created! Welcome.');
        onLogin(data.user);
      } else {
        showNotification(data.message || 'Registration failed.');
      }
    } catch { showNotification('Server connection error.'); } finally { hideLoader(); }
  }

  /* ── Forgot Password Flow ── */
  async function handleSendOTP() {
    if (!fpEmail || !fpEmail.includes('@')) { showNotification('Valid email required.'); return; }
    showLoader('Sending OTP...');
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtp(['', '', '', '', '', '']);
        setOtpExpired(false);
        setOtpStartTime(Date.now());
        setTimeLeft(300);
        goMode('verify-otp');
        showNotification('OTP sent! Check your inbox.');
      } else {
        showNotification(data.message || 'Failed to send OTP.');
      }
    } catch { showNotification('Connection error.'); } finally { hideLoader(); }
  }

  function handleDigitChange(idx, val) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) inputRefs.current[idx+1]?.focus();
  }

  async function handleVerifyOTP() {
    const code = otp.join('');
    if (code.length < 6) { showNotification('Enter 6-digit OTP.'); return; }
    if (otpExpired) { showNotification('OTP expired.'); return; }
    setConfirmedOtp(code);
    goMode('reset-password');
  }

  async function handleResetPassword() {
    if (newPassword.length < 6) { showNotification('Password min. 6 chars.'); return; }
    if (newPassword !== confirmPassword) { showNotification('Passwords do not match.'); return; }
    showLoader('Resetting Password...');
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fpEmail, otp: confirmedOtp, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('Password reset! Please sign in.');
        goMode('login');
      } else {
        showNotification(data.message || 'Reset failed.');
        if (data.message?.toLowerCase().includes('otp')) goMode('verify-otp');
      }
    } catch { showNotification('Connection error.'); } finally { hideLoader(); }
  }

  function formatTime(secs) {
    const m = Math.floor(secs/60).toString().padStart(2, '0');
    const s = (secs%60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  return (
    <div id="authPage">
      <div className="auth-container">
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{
              fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '3px',
              color: 'var(--text-muted)', display: 'inline-block', marginBottom: '0.5rem',
              border: '1px solid var(--border)', padding: '3px 14px', borderRadius: '50px'
            }}>Verification</span>
            <h2 style={{ fontSize: '2.4rem', marginTop: '0.5rem', fontFamily: "'Playfair Display', serif", fontWeight: 400 }}>
              {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : mode === 'forgot' ? 'Forgotten' : mode === 'verify-otp' ? 'Enter OTP' : 'New Password'}
            </h2>
          </div>

          {/* ── Login Form ── */}
          {mode === 'login' && (
            <div id="loginForm">
              <div className="form-group">
                <label>Phone Number</label>
                <input type="tel" placeholder="10-digit number" maxLength="10" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="pw-wrapper">
                  <input type={showPass ? 'text' : 'password'} placeholder="Your password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                  <button type="button" className="pw-eye" onClick={() => setShowPass(s => !s)}>{showPass ? <EyeOffIcon /> : <EyeIcon />}</button>
                </div>
              </div>
              <button className="submit-btn" onClick={handleLogin}>Sign In</button>
              <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-muted)', cursor: 'pointer', borderBottom: '1px solid #ddd' }} onClick={() => goMode('forgot')}>Forgot Password?</span>
              </p>
              <p style={{ textAlign: 'center', marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                New here? <span style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }} onClick={() => goMode('signup')}>Create Account</span>
              </p>
            </div>
          )}

          {/* ── Signup Form ── */}
          {mode === 'signup' && (
            <div id="signupForm">
              <div className="form-group"><label>Full Name</label><input type="text" placeholder="John Doe" value={signupName} onChange={e => setSignupName(e.target.value)} /></div>
              <div className="form-group"><label>Email Address</label><input type="email" placeholder="john@example.com" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} /></div>
              <div className="form-group"><label>Phone Number</label><input type="tel" placeholder="10-digit number" value={signupPhone} onChange={e => setSignupPhone(e.target.value)} /></div>
              <textarea placeholder="Residential Address" style={{ padding: '12px', border: '1px solid var(--border)', width: '100%', height: '80px', marginBottom: '1.2rem', fontFamily: 'inherit' }} value={signupAddress} onChange={e => setSignupAddress(e.target.value)} />
              <div className="form-group">
                <div className="pw-wrapper">
                  <input type={showPass ? 'text' : 'password'} placeholder="Create Password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} />
                  <button type="button" className="pw-eye" onClick={() => setShowPass(s => !s)}>{showPass ? <EyeOffIcon /> : <EyeIcon />}</button>
                </div>
              </div>
              <label className="checkbox-group"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>I consent to personal data usage.</span></label>
              <button className="submit-btn" onClick={handleSignup}>Create Account</button>
              <p style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.8rem' }}><span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => goMode('login')}>Already a member? Sign In</span></p>
            </div>
          )}

          {/* ── Forgot Form ── */}
          {mode === 'forgot' && (
            <div id="forgotForm">
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" placeholder="registered@email.com" value={fpEmail} onChange={e => setFpEmail(e.target.value)} />
              </div>
              <button className="submit-btn" onClick={handleSendOTP}>Send OTP</button>
              <p style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.8rem' }}><span style={{ color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => goMode('login')}>← Back to Login</span></p>
            </div>
          )}

          {/* ── OTP Form ── */}
          {mode === 'verify-otp' && (
            <div id="otpForm">
              <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Enter the 6-digit code sent to <br/> <strong>{fpEmail}</strong></p>
              <div style={{ textAlign: 'center', color: otpExpired ? '#c00' : 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1.5rem' }}>{otpExpired ? 'OTP Expired' : formatTime(timeLeft)}</div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '2rem' }}>
                {otp.map((d, i) => <input key={i} ref={el => inputRefs.current[i] = el} type="text" maxLength="1" value={d} onChange={e => handleDigitChange(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !otp[i] && i > 0) inputRefs.current[i-1]?.focus(); if (e.key === 'Enter') handleVerifyOTP(); }} style={{ width: '45px', height: '55px', textAlign: 'center', fontSize: '1.4rem', fontWeight: 800, border: '2px solid var(--border)', borderRadius: '8px' }} />)}
              </div>
              <button className="submit-btn" onClick={handleVerifyOTP} disabled={otpExpired}>Verify OTP</button>
              <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem' }}><span style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={handleSendOTP}>Resend Code</span></p>
            </div>
          )}

          {/* ── Reset Form ── */}
          {mode === 'reset-password' && (
            <div id="resetForm">
              <div className="form-group"><div className="pw-wrapper"><input type={showPass ? 'text' : 'password'} placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><button type="button" className="pw-eye" onClick={() => setShowPass(s => !s)}>{showPass ? <EyeOffIcon /> : <EyeIcon />}</button></div></div>
              <div className="form-group"><input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></div>
              <button className="submit-btn" onClick={handleResetPassword}>Update Password</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PROFILE PAGE (Main View)
════════════════════════════════════════════ */
export default function ProfilePage() {
  const { products, syncWishlist, showLoader, hideLoader, showNotification } = useApp();
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [orders, setOrders] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [forcingForgotMode, setForcingForgotMode] = useState(false); // To let logged-in users use OTP flow

  // Fetch refresh profile from server on mount
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    refreshFromServer(token);
  }, []);

  // Update wishlist display
  useEffect(() => {
    if (!user || products.length === 0) return;
    const wl = (user.wishlist || []).map(p => {
      const id = typeof p === 'object' ? p._id : p;
      return products.find(x => x._id === id);
    }).filter(Boolean);
    setWishlistItems(wl);
  }, [user, products]);

  async function refreshFromServer(token) {
    try {
      const res = await fetch(`${API_URL}/auth/profile`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const freshUser = data.user || data;
        setUser(freshUser);
        localStorage.setItem('user', JSON.stringify(freshUser));
        if (freshUser.wishlist) syncWishlist(freshUser.wishlist);
        setOrders(freshUser.orders || []);
      }
    } catch {}
  }

  function handleLogout() {
    localStorage.removeItem('user'); localStorage.removeItem('userToken');
    setUser(null); setOrders([]); setWishlistItems([]);
    showNotification('Signed out.');
  }

  async function saveProfile(editForm) {
    const token = localStorage.getItem('userToken');
    showLoader('Saving...');
    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        const updated = (await res.json()).user;
        setUser(updated); localStorage.setItem('user', JSON.stringify(updated));
        setEditMode(false); showNotification('Profile updated!');
      }
    } catch {} finally { hideLoader(); }
  }

  /* ── Conditional Rendering ── */

  // If not logged in OR if a logged-in user wants to use forgot password flow
  if (!user || forcingForgotMode) {
    return (
      <AuthPanel
        onLogin={u => { setUser(u); setForcingForgotMode(false); }}
        initialMode={forcingForgotMode ? 'forgot' : 'login'}
        initialEmail={user?.email || ''}
      />
    );
  }

  return (
    <div id="profilePage" style={{ padding: '3rem 5%' }}>
      <div className="profile-container" style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '3px', color: 'var(--text-muted)', border: '1px solid var(--border)', padding: '3px 14px', borderRadius: '50px', display: 'inline-block', marginBottom: '0.5rem' }}>Member</span>
          <h1 style={{ fontSize: '3rem', fontFamily: "'Playfair Display', serif", fontWeight: 400, margin: '0.5rem 0 0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Hello, {user.name.split(' ')[0]} <IconSparkle size={28} color="var(--accent)" /></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Welcome to your Gwen Beauty dashboard.</p>
        </div>

        {/* ── Personalized Offers (always shown when logged in) ── */}
        <PersonalizedOffers userId={user.id || user._id} token={localStorage.getItem('userToken')} />

        {/* ── Tabbed Dashboard ── */}
        <ProfileTabs user={user} orders={orders} wishlistItems={wishlistItems} onLogout={handleLogout} onResetPassword={() => setForcingForgotMode(true)} />
      </div>
    </div>
  );
}

/* ── Tabbed Profile Dashboard ────────────────────────────────────── */
function ProfileTabs({ user, orders, wishlistItems, onLogout, onResetPassword }) {
  const [tab, setTab] = useState('account');
  const token = localStorage.getItem('userToken');
  const userId = user.id || user._id;
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/products`).then(r => r.ok ? r.json() : []).then(setAllProducts).catch(() => {});
  }, []);

  const TABS = [
    { id: 'account', icon: <IconUser size={14} />, label: 'Account' },
    { id: 'progress', icon: <IconCamera size={14} />, label: 'Skin Tracker' },
    { id: 'subscriptions', icon: <IconRefresh size={14} />, label: 'Subscriptions' },
    { id: 'orders', icon: <IconBox size={14} />, label: 'Orders' },
    { id: 'wishlist', icon: <IconHeart size={14} />, label: 'Wishlist' },
    { id: 'tools', icon: <IconMicroscope size={14} />, label: 'Tools' },
    { id: 'weather', icon: <IconCloud size={14} />, label: 'Weather' },
  ];

  const tabStyle = (id) => ({
    padding: '8px 16px',
    border: 'none',
    background: tab === id ? 'var(--accent)' : 'transparent',
    color: tab === id ? '#fff' : 'var(--text-muted)',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: '0.8rem',
    fontWeight: tab === id ? 700 : 400,
    borderRadius: '8px',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
  });

  return (
    <div style={{ marginTop: '1.5rem' }}>
      {/* Tab bar */}
      <div style={{ display: 'flex', gap: '0.25rem', overflowX: 'auto', padding: '4px', background: '#f5f2ef', borderRadius: '12px', marginBottom: '1.5rem', scrollbarWidth: 'none' }}>
        {TABS.map(t => <button key={t.id} style={{ ...tabStyle(t.id), display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={() => setTab(t.id)}>{t.icon}{t.label}</button>)}
      </div>

      {/* Account Tab */}
      {tab === 'account' && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.8rem' }}>Account Details</h3>
          {[['Full Name', user.name], ['Email', user.email], ['Phone', user.phone]].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #f5f2ef' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{label}</span>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{value}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="submit-btn" style={{ flex: 1, background: '#1a1a1a' }} onClick={onLogout}>Log Out</button>
            <button className="submit-btn" style={{ flex: 1, background: 'transparent', color: 'var(--accent)', border: '1px solid var(--accent)' }} onClick={onResetPassword}>Reset Password</button>
          </div>
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <Link to="/community" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'var(--pink-light)', color: 'var(--accent)', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem', border: '1px solid var(--border)' }}>
              <IconSparkle size={14} color="var(--accent)" /> Visit Community Feed
            </Link>
          </div>
        </div>
      )}

      {/* Skin Progress Tab */}
      {tab === 'progress' && (
        <div className="card">
          <SkinProgressTracker userId={userId} token={token} />
        </div>
      )}

      {/* Subscriptions Tab */}
      {tab === 'subscriptions' && (
        <div className="card">
          <SubscriptionPanel userId={userId} token={token} />
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="card">
          <h3 style={{ margin: '0 0 1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.8rem' }}>My Orders</h3>
          {orders.length === 0 ? (
            <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No orders yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {orders.map(o => {
                const d = new Date(o.createdAt);
                let sc = 'var(--text-muted)';
                if (o.orderStatus === 'Delivered') sc = '#2e7d32';
                else if (o.orderStatus === 'Shipped') sc = '#1976d2';
                return (
                  <div key={o._id} style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '1.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Order #{(o.orderNumber || o._id?.slice(-8) || '').toUpperCase()}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700 }}>₹{o.totalAmount}</div>
                        <div style={{ fontSize: '0.75rem', color: sc, fontWeight: 600 }}>{o.orderStatus || 'Pending'}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div className="card">
          <h3 style={{ margin: '0 0 1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.8rem' }}>Saved for Later ({wishlistItems.length})</h3>
          {wishlistItems.length === 0 ? (
            <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Your wishlist is empty.</p>
          ) : (
            <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1rem' }}>
              {wishlistItems.map((p, i) => p && <ProductCard key={p._id} product={p} index={i} onProductModal={() => {}} />)}
            </div>
          )}
        </div>
      )}

      {/* Tools Tab — Verifier + Comparison */}
      {tab === 'tools' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <ProductVerifier />
          </div>
          <div className="card">
            <IngredientComparison products={allProducts} />
          </div>
        </div>
      )}

      {/* Weather Tab */}
      {tab === 'weather' && (
        <div className="card">
          <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700 }}>Weather-Synced Skincare</h3>
          <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>We'll suggest products suited to today's weather conditions.</p>
          <WeatherSync />
        </div>
      )}
    </div>
  );
}

