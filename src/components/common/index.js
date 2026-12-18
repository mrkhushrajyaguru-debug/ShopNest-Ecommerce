/**
 * Small shared UI components, collected in one file for easy importing:
 *   import { Rating, Spinner, ErrorMessage } from '../components/common';
 */
import { Component, useEffect } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Icon from './Icon';

export { default as Icon } from './Icon';

/* ---------- Rating: 4.3 → ★★★★☆ with partial fill ---------- */
export function Rating({ rate = 0, count, size = 'md' }) {
  const pct = Math.max(0, Math.min(100, (rate / 5) * 100));
  return (
    <span className={`rating rating-${size}`} aria-label={`Rated ${rate.toFixed(1)} out of 5${count != null ? `, ${count} reviews` : ''}`}>
      <span className="stars" aria-hidden="true">
        <span className="stars-empty">★★★★★</span>
        <span className="stars-full" style={{ width: `${pct}%` }}>★★★★★</span>
      </span>
      <span className="rating-num" aria-hidden="true">{rate.toFixed(1)}</span>
      {count != null && <span className="rating-count" aria-hidden="true">({count})</span>}
    </span>
  );
}

/* ---------- Loading spinner / full page loader (used by Suspense) ---------- */
export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="page-loader">
      <Spinner label="Loading page…" />
    </div>
  );
}

/* ---------- Error message with retry ---------- */
export function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="error-box" role="alert">
      <div className="error-icon"><Icon name="alert" size={28} /></div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <Icon name="refresh" size={18} /> Try again
        </button>
      )}
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon = 'package', title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={32} /></div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

/* ---------- Quantity stepper ---------- */
export function QuantitySelector({ value, onChange, min = 1, max = 10, label = 'Quantity' }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Icon name="minus" size={16} />
      </button>
      <span className="qty-value" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

/* ---------- ProtectedRoute: only for logged-in users ---------- */
export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    // Remember where the user wanted to go, so login can send them back
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

/* ---------- Scroll to top on every route change ---------- */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/* ---------- Breadcrumbs ---------- */
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {items.map((item, i) => (
          <li key={item.label}>
            {item.to && i < items.length - 1 ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            {i < items.length - 1 && <Icon name="chevronRight" size={14} />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- ErrorBoundary (class component – no hook equivalent) ---------- */
export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unexpected UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container section">
          <ErrorMessage
            title="This page crashed"
            message="Something unexpected happened. Reloading usually fixes it."
            onRetry={() => window.location.assign('/')}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
