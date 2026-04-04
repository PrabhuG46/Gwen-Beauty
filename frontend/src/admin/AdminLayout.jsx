import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import './admin.css';

export default function AdminLayout() {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'));
  const [section, setSection] = useState('dashboard');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Section data
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Search queries
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [passwordSearch, setPasswordSearch] = useState('');

  // Modals
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', description: '', category: '', price: '', oldPrice: '', stock: '', image: '' });

  const [orderModal, setOrderModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState({ id: '', orderStatus: 'Pending', paymentStatus: 'Pending' });

  const [passwordModal, setPasswordModal] = useState(false);
  const [passwordUser, setPasswordUser] = useState({ id: '', name: '', email: '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const authHeader = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (token) loadSection(section);
  }, [section, token]);

  async function loadSection(s) {
    if (s === 'dashboard') await loadDashboard();
    if (s === 'products') await loadProducts();
    if (s === 'orders') await loadOrders();
    if (s === 'users') await loadUsers();
    if (s === 'passwords') await loadUsers();
    if (s === 'reviews') await loadReviews();
  }

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('adminToken', data.token);
        setToken(data.token);
      } else {
        alert(data.message || 'Login failed');
      }
    } catch { alert('Connection Error: Check if backend is running.'); }
  }

  function logout() {
    localStorage.removeItem('adminToken');
    setToken(null);
  }

  async function loadDashboard() {
    try {
      const res = await fetch(`${API_URL}/admin/dashboard`, { headers: authHeader });
      if (!res.ok) { if (res.status === 401) logout(); return; }
      const data = await res.json();
      setStats(data.stats);
      setRecentOrders(data.recentOrders || []);
    } catch { }
  }

  async function loadProducts() {
    try {
      const res = await fetch(`${API_URL}/admin/products`, { headers: authHeader });
      const data = await res.json();
      if (res.ok) setProducts(data);
    } catch { }
  }

  async function loadOrders() {
    try {
      const res = await fetch(`${API_URL}/admin/orders`, { headers: authHeader });
      const data = await res.json();
      if (res.ok) setOrders(data);
    } catch { }
  }

  async function loadUsers() {
    try {
      const res = await fetch(`${API_URL}/admin/users`, { headers: authHeader });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch { }
  }

  async function loadReviews() {
    try {
      const res = await fetch(`${API_URL}/admin/reviews`, { headers: authHeader });
      const data = await res.json();
      if (res.ok) setReviews(data);
    } catch { }
  }

  async function deleteReview(id) {
    if (!confirm('Permanently delete this review from the studio and database?')) return;
    try {
      const res = await fetch(`${API_URL}/admin/reviews/${id}`, { method: 'DELETE', headers: authHeader });
      if (res.ok) loadReviews();
      else alert('Failed to delete review');
    } catch { alert('Network error'); }
  }

  // Product CRUD
  function openProductModal(product = null) {
    setEditingProduct(product);
    setProductForm(product ? { name: product.name, description: product.description, category: product.category, price: product.price, oldPrice: product.oldPrice || '', stock: product.stock, image: product.images?.[0] || '' } : { name: '', description: '', category: '', price: '', oldPrice: '', stock: '', image: '' });
    setProductModal(true);
  }

  async function submitProduct(e) {
    e.preventDefault();
    const body = { name: productForm.name, description: productForm.description, category: productForm.category, price: parseFloat(productForm.price), oldPrice: parseFloat(productForm.oldPrice) || undefined, stock: parseInt(productForm.stock), images: productForm.image ? [productForm.image] : [] };
    const url = editingProduct ? `${API_URL}/admin/products/${editingProduct._id}` : `${API_URL}/admin/products`;
    const method = editingProduct ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify(body) });
      if (res.ok) { setProductModal(false); loadProducts(); }
    } catch { alert('Operation Failed'); }
  }

  async function deleteProduct(id) {
    if (!confirm('Confirm removal from library?')) return;
    try {
      const res = await fetch(`${API_URL}/admin/products/${id}`, { method: 'DELETE', headers: authHeader });
      if (res.ok) loadProducts();
    } catch { alert('Delete failed'); }
  }

  // Order update
  function openOrderModal(order) {
    setEditingOrder({ id: order._id, orderStatus: order.orderStatus, paymentStatus: order.paymentStatus });
    setOrderModal(true);
  }

  async function submitOrder(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/orders/${editingOrder.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ orderStatus: editingOrder.orderStatus, paymentStatus: editingOrder.paymentStatus }) });
      if (res.ok) { setOrderModal(false); loadOrders(); }
    } catch { }
  }

  // Password reset
  function openPasswordModal(user) {
    setPasswordUser({ id: user._id, name: user.name, email: user.email });
    setNewPassword(''); setConfirmPassword('');
    setPasswordModal(true);
  }

  async function submitPassword(e) {
    e.preventDefault();
    if (newPassword.length < 6) { alert('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { alert('Passwords do not match'); return; }
    try {
      const res = await fetch(`${API_URL}/admin/users/${passwordUser.id}/password`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...authHeader }, body: JSON.stringify({ password: newPassword }) });
      if (res.ok) { alert('Password updated successfully'); setPasswordModal(false); }
      else { const d = await res.json(); alert(d.message || 'Failed to update password'); }
    } catch (e) { alert('Error: ' + e.message); }
  }

  function filterRows(rows, query) {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter(r => JSON.stringify(r).toLowerCase().includes(q));
  }

  if (!token) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-box">
          <h2>Studio Admin</h2>
          <form onSubmit={handleLogin}>
            <div className="admin-form-group"><label>Email Address</label><input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required /></div>
            <div className="admin-form-group">
              <label>Access Password</label>
              <div className="pw-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input type={showPass ? 'text' : 'password'} value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required style={{ paddingRight: '3rem' }} />
                <button type="button" style={{ position: 'absolute', right: '0.8rem', background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} onClick={() => setShowPass(s => !s)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </div>
            <button type="submit" className="admin-btn-login">Open Dashboard</button>
          </form>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Products' },
    { id: 'orders', label: 'Orders' },
    { id: 'users', label: 'Users' },
    { id: 'passwords', label: 'Passwords' },
    { id: 'reviews', label: 'Reviews' },
  ];

  return (
    <div id="dashboard" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-header"><h3>Admin Panel</h3></div>
        <ul className="admin-sidebar-menu">
          {menuItems.map(m => (
            <li key={m.id} className={section === m.id ? 'active' : ''} onClick={() => setSection(m.id)}><span>{m.label}</span></li>
          ))}
        </ul>
      </div>

      {/* Main */}
      <div className="admin-main-content">
        <div className="admin-header">
          <h1>Studio Control</h1>
          <button className="admin-btn" onClick={logout}>Sign Out</button>
        </div>

        {/* Dashboard */}
        {section === 'dashboard' && (
          <div>
            <div className="admin-stats-grid">
              {stats ? [
                { label: 'Inventory List', val: stats.totalProducts },
                { label: 'Studio Orders', val: stats.totalOrders },
                { label: 'Members', val: stats.totalUsers },
                { label: 'Total Reviews', val: stats.totalReviews || 0 },
                { label: 'Studio Revenue', val: `₹${stats.totalRevenue}` },
              ].map((s, i) => (
                <div key={s.label} className="admin-stat-card" style={{ animationDelay: `${(i + 1) * 0.1}s` }}>
                  <h3>{s.label}</h3><div className="number">{s.val}</div>
                </div>
              )) : <div style={{ color: '#999', padding: '2rem' }}>Loading stats…</div>}
            </div>
            <div className="admin-card">
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: '2rem' }}>Recent Bag Activity</h2>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>
                    {recentOrders.map(o => (
                      <tr key={o._id}><td>{o.orderNumber}</td><td>{o.user?.name || 'Guest'}</td><td>₹{o.totalAmount}</td>
                        <td><span className={`admin-badge badge-${o.orderStatus?.toLowerCase()}`}>{o.orderStatus}</span></td>
                        <td style={{ color: '#999' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {section === 'products' && (
          <div className="admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem' }}>Product Library</h2>
              <button className="admin-btn admin-btn-primary" onClick={() => openProductModal()}>New Product</button>
            </div>
            <div className="admin-search-box"><input type="text" placeholder="Filter by name..." value={productSearch} onChange={e => setProductSearch(e.target.value)} /></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                <tbody>
                  {filterRows(products, productSearch).map((p, i) => (
                    <tr key={p._id} style={{ animation: `fadeIn 0.5s ease ${i * 0.05}s both` }}>
                      <td style={{ fontWeight: 500 }}>{p.name}</td>
                      <td style={{ color: '#666' }}>{p.category}</td>
                      <td>₹{p.price}</td><td>{p.stock}</td>
                      <td style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="admin-btn admin-btn-warning" onClick={() => openProductModal(p)}>Edit</button>
                        <button className="admin-btn admin-btn-danger" onClick={() => deleteProduct(p._id)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders */}
        {section === 'orders' && (
          <div className="admin-card">
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: '2rem' }}>Full Order Registry</h2>
            <div className="admin-search-box"><input type="text" placeholder="Search by Order #..." value={orderSearch} onChange={e => setOrderSearch(e.target.value)} /></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filterRows(orders, orderSearch).map(o => (
                    <tr key={o._id}>
                      <td>{o.orderNumber}</td><td>{o.user?.name || 'Guest'}</td><td>{o.products.length} Items</td><td>₹{o.totalAmount}</td>
                      <td><span className={`admin-badge badge-${o.paymentStatus?.toLowerCase()}`}>{o.paymentStatus}</span></td>
                      <td><span className={`admin-badge badge-${o.orderStatus?.toLowerCase()}`}>{o.orderStatus}</span></td>
                      <td><button className="admin-btn admin-btn-primary" onClick={() => openOrderModal(o)}>Update</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users */}
        {section === 'users' && (
          <div className="admin-card">
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: '2rem' }}>Member Directory</h2>
            <div className="admin-search-box"><input type="text" placeholder="Search by name or email..." value={userSearch} onChange={e => setUserSearch(e.target.value)} /></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Activity</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {filterRows(users, userSearch).map(u => {
                    const addr = u.address;
                    const addrStr = addr ? (typeof addr === 'string' ? addr : [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')) : 'N/A';
                    return (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 500 }}>{u.name}</td><td>{u.email}</td><td>{u.phone}</td><td>{addrStr}</td>
                        <td>{u.orders?.length || 0} Orders</td><td style={{ color: '#999' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td><button className="admin-btn admin-btn-danger" onClick={async () => { if (!confirm('Revoke member access?')) return; const res = await fetch(`${API_URL}/admin/users/${u._id}`, { method: 'DELETE', headers: authHeader }); if (res.ok) loadUsers(); }}>Ban</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Passwords */}
        {section === 'passwords' && (
          <div className="admin-card">
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: '2rem' }}>Password Management</h2>
            <div className="admin-search-box"><input type="text" placeholder="Search by name or email..." value={passwordSearch} onChange={e => setPasswordSearch(e.target.value)} /></div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>User</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filterRows(users, passwordSearch).map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 500 }}>{u.name}</td><td>{u.email}</td><td>{u.phone}</td>
                      <td><span style={{ color: '#666' }}>Active</span></td>
                      <td><button className="admin-btn admin-btn-primary" onClick={() => openPasswordModal(u)}>Reset Password</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reviews */}
        {section === 'reviews' && (
          <div className="admin-card">
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: '2rem' }}>Product Reviews</h2>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>Product</th><th>Reviewer</th><th>Rating</th><th>Title</th><th>Comment</th><th>Date</th><th>Action</th></tr></thead>
                <tbody>
                  {reviews.map(r => (
                    <tr key={r._id}>
                      <td>{r.productId?.name || 'Unknown'}</td><td>{r.userName || 'Anonymous'}</td>
                      <td style={{ color: '#ff9800' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</td>
                      <td style={{ fontWeight: 500 }}>{r.title}</td>
                      <td style={{ fontSize: '0.85rem', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.comment}>{r.comment}</td>
                      <td style={{ color: '#999' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td><button className="admin-btn admin-btn-danger" onClick={() => deleteReview(r._id)}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Product Modal */}
        {productModal && (
          <div className="admin-modal">
            <div className="admin-modal-content">
              <span className="admin-close" onClick={() => setProductModal(false)}>✕</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", marginBottom: '2rem' }}>{editingProduct ? 'Modify Entry' : 'New Entry'}</h2>
              <form onSubmit={submitProduct}>
                <div className="admin-form-group"><label>Product Name</label><input type="text" value={productForm.name} onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))} required /></div>
                <div className="admin-form-group"><label>Studio Description</label><textarea rows="3" value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} required /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="admin-form-group"><label>Category</label><input type="text" value={productForm.category} onChange={e => setProductForm(f => ({ ...f, category: e.target.value }))} required /></div>
                  <div className="admin-form-group"><label>Inventory Stock</label><input type="number" value={productForm.stock} onChange={e => setProductForm(f => ({ ...f, stock: e.target.value }))} required /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="admin-form-group"><label>List Price (₹)</label><input type="number" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} required /></div>
                  <div className="admin-form-group"><label>Compare Price (₹)</label><input type="number" value={productForm.oldPrice} onChange={e => setProductForm(f => ({ ...f, oldPrice: e.target.value }))} /></div>
                </div>
                <div className="admin-form-group"><label>Showcase Image URL</label><input type="text" value={productForm.image} onChange={e => setProductForm(f => ({ ...f, image: e.target.value }))} /></div>
                <button type="submit" className="admin-submit-btn">Update Catalog</button>
              </form>
            </div>
          </div>
        )}

        {/* Order Modal */}
        {orderModal && (
          <div className="admin-modal">
            <div className="admin-modal-content">
              <span className="admin-close" onClick={() => setOrderModal(false)}>✕</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", marginBottom: '2rem' }}>Order Status Sync</h2>
              <form onSubmit={submitOrder}>
                <div className="admin-form-group">
                  <label>Fulfillment Status</label>
                  <select value={editingOrder.orderStatus} onChange={e => setEditingOrder(o => ({ ...o, orderStatus: e.target.value }))}>
                    {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Payment Registry</label>
                  <select value={editingOrder.paymentStatus} onChange={e => setEditingOrder(o => ({ ...o, paymentStatus: e.target.value }))}>
                    {['Pending', 'Paid', 'Failed'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <button type="submit" className="admin-submit-btn">Update Records</button>
              </form>
            </div>
          </div>
        )}

        {/* Password Modal */}
        {passwordModal && (
          <div className="admin-modal">
            <div className="admin-modal-content">
              <span className="admin-close" onClick={() => setPasswordModal(false)}>✕</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", marginBottom: '2rem' }}>Reset User Password</h2>
              <form onSubmit={submitPassword}>
                <div className="admin-form-group"><label>User Name</label><input type="text" value={passwordUser.name} readOnly style={{ background: '#f5f5f5' }} /></div>
                <div className="admin-form-group"><label>User Email</label><input type="email" value={passwordUser.email} readOnly style={{ background: '#f5f5f5' }} /></div>
                <div className="admin-form-group">
                  <label>New Password</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="password" placeholder="Min. 6 characters" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Confirm Password</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="password" placeholder="Repeat password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                  </div>
                </div>
                <button type="submit" className="admin-submit-btn">Set Password</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
