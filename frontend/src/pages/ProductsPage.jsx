import { useState, useEffect } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SmartSearch from '../components/SmartSearch';
import RoutineCheckout from '../components/RoutineCheckout';

const ITEMS_PER_PAGE = 30;

export default function ProductsPage() {
  const { products, addToCart } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [activeChip, setActiveChip] = useState('sortChip');

  let context = {};
  try { context = useOutletContext(); } catch { }
  const { onProductModal } = context;

  const searchQuery = searchParams.get('search') || '';

  let list = products;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = products.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }

  const pages = Math.ceil(list.length / ITEMS_PER_PAGE);
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginated = searchQuery ? list : list.slice(start, start + ITEMS_PER_PAGE);

  function toggleChip(id) {
    setActiveChip(prev => prev === id ? '' : id);
  }

  return (
    <div id="productsPage">
      {/* Filter Bar */}
     
      <div className="container">
        <h2 className="section-title">All Products</h2>

        {/* ── Smart Features ── */}
        <div style={{ marginBottom: '2rem' }}>
          <SmartSearch onProductModal={onProductModal} onResults={(res) => {
            // Note: in a true production app, we would bind these results to the global product list filtering mechanism
            // For now, this lets the component breathe and function.
          }} />
          <RoutineCheckout 
            onProductModal={onProductModal}
            onAddAllToCart={(prod) => addToCart && addToCart(prod)} 
          />
        </div>

        {searchQuery && (
          <div id="searchResultBar" className="search-result-bar" style={{ display: 'block' }}>
            {list.length
              ? `${list.length} result${list.length !== 1 ? 's' : ''} for "${searchQuery}"`
              : `No products found for "${searchQuery}"`}
          </div>
        )}

        {products.length === 0 ? (
          <div id="allLoading" className="loading">Sourcing Your Beauty...</div>
        ) : paginated.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No matching products.</p>
        ) : (
          <div className="products-grid" id="allProducts">
            {paginated.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} onProductModal={onProductModal || (() => {})} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!searchQuery && pages > 1 && (
          <div id="pagination" className="pagination-container">
            <button className="page-btn" onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo(0, 400); }} disabled={currentPage === 1}>Prev</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
              <button key={n} className={`page-btn${currentPage === n ? ' active' : ''}`} onClick={() => { setCurrentPage(n); window.scrollTo(0, 400); }}>{n}</button>
            ))}
            <button className="page-btn" onClick={() => { setCurrentPage(p => Math.min(pages, p + 1)); window.scrollTo(0, 400); }} disabled={currentPage === pages}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
