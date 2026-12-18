import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../common/Icon';
import './Navbar.css';

const CATEGORY_LINKS = [
  { label: 'Electronics', value: 'electronics' },
  { label: 'Jewelry', value: 'jewelery' },
  { label: 'Men', value: "men's clothing" },
  { label: 'Women', value: "women's clothing" },
];

/**
 * Navbar – sticky header with logo, category links, search, cart badge
 * and account menu. Reads global state from CartContext and AuthContext.
 */
export default function Navbar() {
  const { totals } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const accountRef = useRef(null);
  const prevCount = useRef(totals.itemCount);

  // Close menus when the route changes
  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  // Keep the search box in sync with the URL (?q=)
  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);

  // Animate the cart badge when the count goes up
  useEffect(() => {
    if (totals.itemCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 400);
      prevCount.current = totals.itemCount;
      return () => clearTimeout(t);
    }
    prevCount.current = totals.itemCount;
    return undefined;
  }, [totals.itemCount]);

  // Close the account dropdown on outside click
  useEffect(() => {
    if (!accountOpen) return undefined;
    const onClick = (e) => !accountRef.current?.contains(e.target) && setAccountOpen(false);
    const onKey = (e) => e.key === 'Escape' && setAccountOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}#products` : '/#products');
  };

  const activeCategory = location.pathname === '/' ? params.get('category') : null;

  return (
    <header className="navbar">
      <div className="nav-promo">
        <Icon name="truck" size={15} />
        <span>
          <span className="promo-long">Free shipping on orders over $100 · </span>Use code <strong>SAVE10</strong> for 10% off
        </span>
      </div>

      <div className="container nav-inner">
        <button type="button" className="nav-icon-btn nav-burger" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-controls="nav-links" aria-label="Toggle menu">
          <Icon name={menuOpen ? 'x' : 'menu'} />
        </button>

        <Link to="/" className="nav-logo" aria-label="ShopNest home">
          <span className="nav-logo-mark" aria-hidden="true">
            <Icon name="cart" size={18} strokeWidth={2.4} />
          </span>
          <span className="nav-logo-text">Shop<span>Nest</span></span>
        </Link>

        <nav id="nav-links" className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          <NavLink to="/" end className={() => (location.pathname === '/' && !activeCategory ? 'active' : '')}>
            All
          </NavLink>
          {CATEGORY_LINKS.map((c) => (
            <Link key={c.value} to={`/?category=${encodeURIComponent(c.value)}#products`} className={activeCategory === c.value ? 'active' : ''}>
              {c.label}
            </Link>
          ))}
          {user && <NavLink to="/orders">My Orders</NavLink>}
        </nav>

        <form className="nav-search" role="search" onSubmit={onSearch}>
          <Icon name="search" size={18} />
          <label htmlFor="nav-search-input" className="visually-hidden">Search products</label>
          <input id="nav-search-input" type="search" placeholder="Search products…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>

        <div className="nav-actions">
          {user ? (
            <div className="nav-account" ref={accountRef}>
              <button type="button" className="nav-avatar-btn" onClick={() => setAccountOpen((o) => !o)} aria-expanded={accountOpen} aria-haspopup="menu">
                <span className="nav-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
                <span className="nav-hello">
                  <small>Hello,</small> {user.name.split(' ')[0]}
                </span>
                <Icon name="chevronDown" size={16} />
              </button>
              {accountOpen && (
                <div className="nav-dropdown" role="menu">
                  <p className="nav-dropdown-email">{user.email}</p>
                  <Link to="/orders" role="menuitem"><Icon name="package" size={17} /> My orders</Link>
                  <button type="button" role="menuitem" onClick={() => { logout(); navigate('/'); }}>
                    <Icon name="logout" size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" state={{ from: location.pathname }} className="nav-login">
              <Icon name="user" size={19} /> <span>Sign in</span>
            </Link>
          )}

          <Link to="/cart" className="nav-cart" aria-label={`Cart, ${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'}`}>
            <Icon name="cart" size={22} />
            {totals.itemCount > 0 && <span className={`nav-badge ${bump ? 'bump' : ''}`}>{totals.itemCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
