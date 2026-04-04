import { useOutletContext, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SmartSearch from '../components/SmartSearch';
export default function HomePage() {
  const { products } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  let context = {};
  try { context = useOutletContext(); } catch { }
  const { onProductModal, addToCart } = context || {};

  let featured = products.filter(p => p.featured);
  if (featured.length < 6) {
    const others = products.filter(p => !p.featured).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    featured = [...featured, ...others];
  }
  featured = featured.slice(0, 12);

  return (
    <div id="homePage">
      <div className="container" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        <SmartSearch onProductModal={onProductModal} onResults={(res) => {
          // Note: in a true production app, we would bind these results to the global product list filtering mechanism
          // For now, this lets the component breathe and function.
        }} />
      </div>
      {/* Hero Banner */}
      <div className="container">
        <section className="hero">
          <div className="hero-content-inner">
            <span className="hero-badge">New Arrivals 2026</span>
            <h1>Discover Your<br />Radiance</h1>
            <button className="hero-btn" onClick={() => navigate('/products')}>Shop Now</button>
          </div>
        </section>
      </div>

      <div className="container">
        <h2 className="section-title">Featured Products</h2>
        {products.length === 0 ? (
          <div id="featuredLoading" className="loading">Loading arrivals...</div>
        ) : (
          <div className="products-grid" id="featuredProducts">
            {featured.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} onProductModal={onProductModal || (() => {})} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
