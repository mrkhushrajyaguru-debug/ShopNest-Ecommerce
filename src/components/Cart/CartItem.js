import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useCart, MAX_QUANTITY } from '../../contexts/CartContext';
import { QuantitySelector, Icon } from '../common';
import { formatPrice, formatCategory } from '../../utils/format';

/** CartItem – one line in the cart: image, name, quantity stepper, line total, remove. */
function CartItem({ item, onRemove }) {
  const { updateQuantity } = useCart();

  return (
    <li className="cart-item">
      <Link to={`/products/${item.id}`} className="cart-item-img">
        <img src={item.image} alt="" loading="lazy" width="96" height="96" />
      </Link>

      <div className="cart-item-info">
        <p className="cart-item-cat">{formatCategory(item.category || '')}</p>
        <Link to={`/products/${item.id}`} className="cart-item-title">{item.title}</Link>
        <p className="cart-item-unit">{formatPrice(item.price)} each</p>
      </div>

      <div className="cart-item-qty">
        <QuantitySelector
          value={item.quantity}
          max={MAX_QUANTITY}
          onChange={(q) => (q < 1 ? onRemove(item) : updateQuantity(item.id, q))}
          label={`Quantity for ${item.title}`}
          min={0}
        />
      </div>

      <p className="cart-item-total">{formatPrice(item.price * item.quantity)}</p>

      <button type="button" className="cart-item-remove" onClick={() => onRemove(item)} aria-label={`Remove ${item.title} from cart`}>
        <Icon name="trash" size={18} />
      </button>
    </li>
  );
}

export default memo(CartItem);
