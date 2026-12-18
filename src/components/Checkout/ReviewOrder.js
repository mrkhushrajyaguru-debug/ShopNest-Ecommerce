import { Icon } from '../common';
import { formatPrice } from '../../utils/format';

/** ReviewOrder – step 3: confirm address, payment and items before placing the order. */
export default function ReviewOrder({ items, shipping, payment, onEdit, onBack, onPlaceOrder, placing }) {
  const last4 = payment.cardNumber?.replace(/\D/g, '').slice(-4);
  return (
    <div className="checkout-card">
      <h2 className="checkout-card-title">
        <Icon name="check" /> Review your order
      </h2>

      <div className="review-grid">
        <section className="review-box">
          <header>
            <h3>Ship to</h3>
            <button type="button" className="link-btn" onClick={() => onEdit(0)}>Edit</button>
          </header>
          <p><strong>{shipping.fullName}</strong></p>
          <p>{shipping.address}</p>
          <p>{shipping.city}, {shipping.state} {shipping.zip}</p>
          <p>{shipping.country}</p>
          <p className="muted">{shipping.email} · {shipping.phone}</p>
        </section>
        <section className="review-box">
          <header>
            <h3>Payment</h3>
            <button type="button" className="link-btn" onClick={() => onEdit(1)}>Edit</button>
          </header>
          {payment.method === 'cod' ? (
            <p><strong>Cash on delivery</strong></p>
          ) : (
            <>
              <p><strong>Card ending in {last4}</strong></p>
              <p>{payment.cardName}</p>
              <p className="muted">Expires {payment.expiry}</p>
            </>
          )}
        </section>
      </div>

      <h3 className="review-items-title">Items ({items.reduce((n, i) => n + i.quantity, 0)})</h3>
      <ul className="review-items">
        {items.map((item) => (
          <li key={item.id}>
            <img src={item.image} alt="" width="56" height="56" loading="lazy" />
            <span className="review-item-title">{item.title}</span>
            <span className="muted">× {item.quantity}</span>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </li>
        ))}
      </ul>

      <div className="checkout-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack} disabled={placing}>
          <Icon name="chevronLeft" size={18} /> Back
        </button>
        <button type="button" className="btn btn-primary btn-lg" onClick={onPlaceOrder} disabled={placing}>
          {placing ? (<><span className="spinner spinner-sm" aria-hidden="true" /> Placing order…</>) : (<><Icon name="lock" size={18} /> Place order</>)}
        </button>
      </div>
    </div>
  );
}
