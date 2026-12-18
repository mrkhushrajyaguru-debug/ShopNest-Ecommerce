import { useState, useContext, memo } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import { useToast } from '../../contexts/ToastContext';
import { Rating, Icon } from '../common';
import { formatPrice, formatCategory } from '../../utils/format';
import './ProductCard.css';

/**
 * ProductCard – one product in the grid.
 * Based on the Week 8 sample code, extended with: a link to the detail
 * page, partial-star rating, toast feedback, "in cart" state and
 * React.memo (cards only re-render when their own product changes).
 */
function ProductCard({ product }) {
  const { addToCart, getQuantity } = useContext(CartContext);
  const { showToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const inCart = getQuantity(product.id);

  const handleAddToCart = async () => {
    setIsAdding(true);
    await addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: 1,
    });
    setIsAdding(false);
    setAdded(true);
    showToast('Added to cart', { action: { label: 'View cart', to: '/cart' } });
    // Show success feedback
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="product-card">
      {/* Image link is hidden from screen readers / Tab key – the title link below is the accessible one */}
      <Link to={`/products/${product.id}`} className="product-image" tabIndex={-1} aria-hidden="true">
        <img src={product.image} alt="" loading="lazy" decoding="async" width="400" height="400" />
        {product.rating.rate >= 4.5 && <span className="product-badge">Top rated</span>}
        {product.price < 15 && <span className="product-badge badge-deal">Under $15</span>}
      </Link>

      <div className="product-info">
        <p className="product-category">{formatCategory(product.category)}</p>
        <h3 className="product-title">
          <Link to={`/products/${product.id}`}>{product.title}</Link>
        </h3>
        <Rating rate={product.rating.rate} count={product.rating.count} size="sm" />

        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className={`add-to-cart-btn ${isAdding ? 'adding' : ''} ${added ? 'added' : ''}`}
            onClick={handleAddToCart}
            disabled={isAdding}
            aria-label={`Add ${product.title} to cart`}
          >
            <Icon name={added ? 'check' : 'cart'} size={17} />
            <span>{isAdding ? 'Adding…' : added ? 'Added' : 'Add'}</span>
          </button>
        </div>
        {inCart > 0 && <p className="product-incart">{inCart} in your cart</p>}
      </div>
    </article>
  );
}

export default memo(ProductCard);

/** Grey placeholder with the same shape as a card (shown while loading). */
export function ProductCardSkeleton() {
  return (
    <div className="product-card skeleton-card" aria-hidden="true">
      <div className="product-image skeleton" />
      <div className="product-info">
        <div className="skeleton skeleton-line" style={{ width: '40%' }} />
        <div className="skeleton skeleton-line" style={{ width: '90%', height: 16 }} />
        <div className="skeleton skeleton-line" style={{ width: '70%', height: 16 }} />
        <div className="skeleton skeleton-line" style={{ width: '50%' }} />
        <div className="product-footer">
          <div className="skeleton skeleton-line" style={{ width: 70, height: 22 }} />
          <div className="skeleton" style={{ width: 80, height: 38, borderRadius: 10 }} />
        </div>
      </div>
    </div>
  );
}
