import { Link } from 'react-router-dom';
import { Icon } from '../common';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-features">
        {[
          { icon: 'truck', title: 'Free shipping', text: 'On every order over $100' },
          { icon: 'refresh', title: '30-day returns', text: 'Changed your mind? No problem' },
          { icon: 'shield', title: 'Secure payments', text: 'Your data is always protected' },
          { icon: 'sparkle', title: 'Top-rated quality', text: 'Loved by thousands of shoppers' },
        ].map((f) => (
          <div key={f.title} className="footer-feature">
            <span className="footer-feature-icon"><Icon name={f.icon} size={22} /></span>
            <div>
              <strong>{f.title}</strong>
              <p>{f.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="footer-main">
        <div className="container footer-grid">
          <div>
            <p className="footer-logo">Shop<span>Nest</span></p>
            <p className="footer-about">A modern e-commerce frontend built with React, React Router and the Context API. Week 8 capstone project.</p>
          </div>
          <nav aria-label="Shop">
            <h3>Shop</h3>
            <Link to="/?category=electronics#products">Electronics</Link>
            <Link to="/?category=jewelery#products">Jewelry</Link>
            <Link to={`/?category=${encodeURIComponent("men's clothing")}#products`}>Men's clothing</Link>
            <Link to={`/?category=${encodeURIComponent("women's clothing")}#products`}>Women's clothing</Link>
          </nav>
          <nav aria-label="Account">
            <h3>Account</h3>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create account</Link>
            <Link to="/orders">My orders</Link>
            <Link to="/cart">Cart</Link>
          </nav>
          <div>
            <h3>Built with</h3>
            <ul className="footer-tech">
              {['React 18', 'React Router 6', 'Context API', 'FakeStoreAPI'].map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© {new Date().getFullYear()} ShopNest · Demo store for learning – no real orders are processed.</p>
          <p>Product data: <a href="https://fakestoreapi.com" target="_blank" rel="noopener noreferrer">FakeStoreAPI</a></p>
        </div>
      </div>
    </footer>
  );
}
