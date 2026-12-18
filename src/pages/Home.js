import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useProducts from '../hooks/useProducts';
import ProductList from '../components/ProductList/ProductList';
import { Icon } from '../components/common';
import { formatCategory, formatPrice } from '../utils/format';

const CATEGORY_STYLE = {
  electronics: { emoji: '🎧', tint: '#e0e7ff', ink: '#3730a3' },
  jewelery: { emoji: '💍', tint: '#fef3c7', ink: '#92400e' },
  "men's clothing": { emoji: '🧥', tint: '#dcfce7', ink: '#166534' },
  "women's clothing": { emoji: '👗', tint: '#fce7f3', ink: '#9d174d' },
};

/** Home page: hero banner, category tiles and the full product catalogue. */
export default function Home() {
  const { products, loading, error, retry, offline } = useProducts();
  const location = useLocation();

  // Scroll to #products when arriving from a navbar link / search
  useEffect(() => {
    if (location.hash === '#products' && !loading) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash, location.search, loading]);

  const categories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const c = map.get(p.category) || { name: p.category, count: 0, from: Infinity, image: p.image };
      c.count += 1;
      c.from = Math.min(c.from, p.price);
      map.set(p.category, c);
    });
    return [...map.values()];
  }, [products]);

  const heroProduct = products.find((p) => p.id === 14) || products[0];

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-eyebrow"><Icon name="sparkle" size={15} /> New season · Up to 40% off</span>
            <h1>Everything you love,<br /><span>delivered fast.</span></h1>
            <p>Shop electronics, jewelry and fashion from top brands. Free shipping over $100 and hassle-free 30-day returns.</p>
            <div className="hero-ctas">
              <a href="#products" className="btn btn-primary btn-lg">Shop now <Icon name="arrowRight" size={18} /></a>
              <Link to="/?category=electronics#products" className="btn btn-light btn-lg">Explore electronics</Link>
            </div>
            <dl className="hero-stats">
              <div><dt>Products</dt><dd>{products.length || '20'}+</dd></div>
              <div><dt>Happy customers</dt><dd>12k</dd></div>
              <div><dt>Avg. rating</dt><dd>4.6★</dd></div>
            </dl>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            {heroProduct && (
              <div className="hero-card">
                <img src={heroProduct.image} alt="" />
                <div className="hero-card-info">
                  <span>Deal of the day</span>
                  <strong>{formatPrice(heroProduct.price)}</strong>
                </div>
              </div>
            )}
            <div className="hero-chip hero-chip-1"><Icon name="truck" size={16} /> Free delivery</div>
            <div className="hero-chip hero-chip-2"><Icon name="shield" size={16} /> Secure checkout</div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container section" aria-labelledby="cat-title">
          <div className="section-head">
            <h2 id="cat-title">Shop by category</h2>
          </div>
          <div className="cat-grid">
            {categories.map((c) => {
              const style = CATEGORY_STYLE[c.name] || { emoji: '🛍️', tint: '#f1f5f9', ink: '#334155' };
              return (
                <Link key={c.name} to={`/?category=${encodeURIComponent(c.name)}#products`} className="cat-tile" style={{ '--tint': style.tint, '--ink-c': style.ink }}>
                  <span className="cat-emoji" aria-hidden="true">{style.emoji}</span>
                  <span className="cat-name">{formatCategory(c.name)}</span>
                  <span className="cat-meta">{c.count} items · from {formatPrice(c.from)}</span>
                  <Icon name="arrowRight" size={18} className="cat-arrow" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section id="products" className="container section products-section" aria-labelledby="products-title">
        <div className="section-head">
          <h2 id="products-title">All products</h2>
        </div>
        {offline && (
          <div className="offline-banner" role="status">
            <Icon name="wifiOff" size={18} />
            <span>FakeStoreAPI is unreachable right now, so you're seeing our offline catalogue.</span>
            <button type="button" className="link-btn" onClick={retry}>Retry</button>
          </div>
        )}
        <ProductList products={products} loading={loading} error={error} onRetry={retry} />
      </section>
    </>
  );
}
