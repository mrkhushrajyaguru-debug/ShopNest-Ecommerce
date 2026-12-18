import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProduct } from '../hooks/useProducts';
import useProducts from '../hooks/useProducts';
import { useCart, MAX_QUANTITY } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import ProductCard from '../components/ProductCard/ProductCard';
import { Rating, QuantitySelector, ErrorMessage, Breadcrumbs, Icon, Spinner } from '../components/common';
import { getRelated } from '../utils/productFilters';
import { formatPrice, formatCategory } from '../utils/format';

/** ProductDetail – /products/:id */
export default function ProductDetail() {
  const { id } = useParams(); // dynamic route parameter
  const navigate = useNavigate();
  const { product, loading, error, retry } = useProduct(id);
  const { products } = useProducts();
  const { addToCart, getQuantity } = useCart();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const related = useMemo(() => getRelated(products, product), [products, product]);

  if (loading) {
    return <div className="container section"><Spinner label="Loading product…" /></div>;
  }

  if (error) {
    return (
      <div className="container section">
        <ErrorMessage
          title={error.status === 404 ? 'Product not found' : "Couldn't load this product"}
          message={error.status === 404 ? "This product doesn't exist or was removed." : error.message}
          onRetry={error.status === 404 ? undefined : retry}
        />
        <p className="center"><Link to="/" className="btn btn-outline">Back to shop</Link></p>
      </div>
    );
  }

  const inCart = getQuantity(product.id);
  const maxAddable = MAX_QUANTITY - inCart;

  const handleAdd = async (goToCart = false) => {
    setAdding(true);
    await addToCart({ id: product.id, title: product.title, price: product.price, image: product.image, category: product.category, quantity: qty });
    setAdding(false);
    if (goToCart) return navigate('/cart');
    showToast(`${qty} × added to cart`, { action: { label: 'View cart', to: '/cart' } });
    setQty(1);
  };

  return (
    <div className="container section">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: formatCategory(product.category), to: `/?category=${encodeURIComponent(product.category)}#products` },
          { label: product.title },
        ]}
      />

      <div className="pdp">
        <div className="pdp-gallery">
          <img src={product.image} alt={product.title} width="600" height="600" />
        </div>

        <div className="pdp-info">
          <p className="pdp-category">{formatCategory(product.category)}</p>
          <h1 className="pdp-title">{product.title}</h1>
          <Rating rate={product.rating.rate} count={product.rating.count} />

          <div className="pdp-price">
            <strong>{formatPrice(product.price)}</strong>
            <span className="pdp-tax">Inclusive of all taxes at checkout</span>
          </div>

          <p className="pdp-desc">{product.description}</p>

          <div className="pdp-buy">
            <QuantitySelector value={qty} onChange={(q) => setQty(Math.max(1, Math.min(q, maxAddable)))} max={Math.max(1, maxAddable)} />
            <button type="button" className="btn btn-primary btn-lg" onClick={() => handleAdd(false)} disabled={adding || maxAddable <= 0}>
              <Icon name="cart" size={19} /> {adding ? 'Adding…' : 'Add to cart'}
            </button>
            <button type="button" className="btn btn-dark btn-lg" onClick={() => handleAdd(true)} disabled={adding || maxAddable <= 0}>
              Buy now
            </button>
          </div>
          {inCart > 0 && (
            <p className="pdp-incart">
              <Icon name="check" size={16} /> {inCart} already in your cart · <Link to="/cart">View cart</Link>
              {maxAddable <= 0 && ' (maximum reached)'}
            </p>
          )}

          <ul className="pdp-perks">
            <li><Icon name="truck" size={18} /> <span><strong>Free delivery</strong> on orders over $100</span></li>
            <li><Icon name="refresh" size={18} /> <span><strong>30-day returns</strong>, no questions asked</span></li>
            <li><Icon name="shield" size={18} /> <span><strong>1-year warranty</strong> included</span></li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title">You may also like</h2>
          </div>
          <div className="product-grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
