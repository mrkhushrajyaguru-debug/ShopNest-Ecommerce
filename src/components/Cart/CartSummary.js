import { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { validateCoupon, FREE_SHIPPING_THRESHOLD } from '../../utils/cartMath';
import { formatPrice } from '../../utils/format';
import { Icon } from '../common';

/**
 * CartSummary – totals box with coupon field and free-shipping progress.
 * Used on the cart page AND the checkout page (reusable component).
 *   footer   optional element rendered at the bottom (e.g. checkout button)
 *   compact  hide the coupon field
 */
export default function CartSummary({ footer, compact = false, title = 'Order summary' }) {
  const { totals, coupon, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const onApply = (e) => {
    e.preventDefault();
    const result = validateCoupon(code, totals.subtotal);
    if (result.error) return setError(result.error);
    applyCoupon(result.coupon);
    setCode('');
    setError('');
  };

  const progress = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">{title}</h2>

      {totals.itemCount > 0 && (
        <div className="ship-progress">
          {totals.amountToFreeShipping > 0 ? (
            <p>Add <strong>{formatPrice(totals.amountToFreeShipping)}</strong> more for <strong>free shipping</strong></p>
          ) : (
            <p className="ship-ok"><Icon name="truck" size={16} /> You've unlocked <strong>free shipping!</strong></p>
          )}
          <div className="ship-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Progress to free shipping">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="summary-lines">
        <div><dt>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        {totals.discount > 0 && <div className="discount"><dt>Discount ({coupon.code})</dt><dd>−{formatPrice(totals.discount)}</dd></div>}
        <div><dt>Shipping</dt><dd>{totals.shipping === 0 ? <span className="free">Free</span> : formatPrice(totals.shipping)}</dd></div>
        <div><dt>Estimated tax (8%)</dt><dd>{formatPrice(totals.tax)}</dd></div>
        <div className="summary-total"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>

      {!compact && (
        coupon ? (
          <div className="coupon-applied">
            <Icon name="tag" size={16} />
            <span><strong>{coupon.code}</strong> · {coupon.label}</span>
            <button type="button" className="link-btn" onClick={removeCoupon}>Remove</button>
          </div>
        ) : (
          <form className="coupon" onSubmit={onApply} noValidate>
            <label htmlFor="coupon" className="visually-hidden">Coupon code</label>
            <input id="coupon" placeholder="Coupon code" value={code} onChange={(e) => { setCode(e.target.value); setError(''); }}
              aria-invalid={Boolean(error)} aria-describedby={error ? 'coupon-error' : 'coupon-hint'} />
            <button type="submit" className="btn btn-outline" disabled={!code.trim()}>Apply</button>
            {error ? <p id="coupon-error" className="field-error">{error}</p> : <p id="coupon-hint" className="coupon-hint">Try SAVE10, WELCOME5 or FREESHIP</p>}
          </form>
        )
      )}

      {footer}

      <ul className="trust">
        <li><Icon name="lock" size={15} /> Secure checkout</li>
        <li><Icon name="refresh" size={15} /> 30-day returns</li>
      </ul>
    </section>
  );
}
