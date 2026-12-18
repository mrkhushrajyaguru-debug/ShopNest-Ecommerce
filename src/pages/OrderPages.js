import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { EmptyState, Icon } from '../components/common';
import { formatPrice, formatDate } from '../utils/format';

/* ================= ORDER SUCCESS – /order-success/:orderId ================= */
export function OrderSuccess() {
  const { orderId } = useParams();
  const { state } = useLocation();
  const { getOrders } = useAuth();
  const order = state?.order || getOrders().find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="container section">
        <EmptyState icon="package" title="Order not found" message="We couldn't find that order." action={<Link to="/orders" className="btn btn-primary">View my orders</Link>} />
      </div>
    );
  }

  const eta = new Date(order.createdAt);
  eta.setDate(eta.getDate() + 5);

  return (
    <div className="container section">
      <div className="success">
        <div className="success-check" aria-hidden="true">
          <Icon name="check" size={40} strokeWidth={3} />
        </div>
        <h1>Thank you for your order!</h1>
        <p>A confirmation has been sent to <strong>{order.shipping.email}</strong>.</p>

        <dl className="success-meta">
          <div><dt>Order number</dt><dd>{order.id}</dd></div>
          <div><dt>Total paid</dt><dd>{formatPrice(order.totals.total)}</dd></div>
          <div><dt>Payment</dt><dd>{order.payment.method}{order.payment.last4 ? ` •••• ${order.payment.last4}` : ''}</dd></div>
          <div><dt>Estimated delivery</dt><dd>{eta.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</dd></div>
        </dl>

        <div className="success-actions">
          <Link to="/orders" className="btn btn-outline btn-lg"><Icon name="package" size={18} /> View my orders</Link>
          <Link to="/" className="btn btn-primary btn-lg">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}

/* ================= ORDER HISTORY – /orders (protected) ================= */
export function OrdersPage() {
  const { getOrders, user } = useAuth();
  const orders = getOrders();

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>My orders</h1>
          <p>{orders.length ? `${orders.length} order${orders.length === 1 ? '' : 's'} for ${user.email}` : 'No orders yet'}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState icon="package" title="No orders yet" message="When you place an order it will appear here."
          action={<Link to="/" className="btn btn-primary">Start shopping</Link>} />
      ) : (
        <ul className="orders">
          {orders.map((o) => (
            <li key={o.id} className="order-card">
              <header>
                <div><small>Order</small><strong>{o.id}</strong></div>
                <div><small>Placed</small><span>{formatDate(o.createdAt)}</span></div>
                <div><small>Total</small><strong>{formatPrice(o.totals.total)}</strong></div>
                <span className="order-status">{o.status}</span>
              </header>
              <div className="order-items">
                {o.items.map((i) => (
                  <Link key={i.id} to={`/products/${i.id}`} className="order-item">
                    <img src={i.image} alt="" width="52" height="52" loading="lazy" />
                    <span>{i.title}</span>
                    <small>× {i.quantity}</small>
                  </Link>
                ))}
              </div>
              <footer>
                Ship to {o.shipping.fullName}, {o.shipping.city} · {o.payment.method}{o.payment.last4 ? ` •••• ${o.payment.last4}` : ''}
              </footer>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ================= 404 ================= */
export function NotFound() {
  return (
    <div className="container section">
      <EmptyState icon="search" title="Page not found" message="The page you're looking for doesn't exist."
        action={<Link to="/" className="btn btn-primary">Go to the shop</Link>} />
    </div>
  );
}
