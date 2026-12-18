import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import CartItem from '../components/Cart/CartItem';
import CartSummary from '../components/Cart/CartSummary';
import { EmptyState, Icon } from '../components/common';
import '../components/Cart/Cart.css';

/** CartPage – /cart */
export default function CartPage() {
  const { items, totals, removeFromCart, addToCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRemove = (item) => {
    removeFromCart(item.id);
    showToast(`Removed “${item.title.slice(0, 28)}${item.title.length > 28 ? '…' : ''}”`, {
      type: 'info',
      duration: 5000,
      action: { label: 'Undo', onClick: () => addToCart(item) }, // put the same item (and quantity) back
    });
  };

  if (items.length === 0) {
    return (
      <div className="container section">
        <EmptyState
          icon="cart"
          title="Your cart is empty"
          message="Looks like you haven't added anything yet. Let's fix that!"
          action={<Link to="/" className="btn btn-primary btn-lg">Start shopping <Icon name="arrowRight" size={18} /></Link>}
        />
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Shopping cart</h1>
          <p>{totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} in your cart</p>
        </div>
        <button type="button" className="link-btn link-danger" onClick={() => { clearCart(); showToast('Cart cleared', { type: 'info' }); }}>
          <Icon name="trash" size={16} /> Clear cart
        </button>
      </div>

      <div className="two-col">
        <div>
          <ul className="cart-list" aria-label="Cart items">
            {items.map((item) => <CartItem key={item.id} item={item} onRemove={handleRemove} />)}
          </ul>
          <Link to="/" className="continue-link"><Icon name="chevronLeft" size={18} /> Continue shopping</Link>
        </div>

        <CartSummary
          footer={
            <>
              <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => navigate('/checkout')}>
                <Icon name="lock" size={18} /> Proceed to checkout
              </button>
              {!isAuthenticated && <p className="summary-note">You'll be asked to sign in before payment.</p>}
            </>
          }
        />
      </div>
    </div>
  );
}
