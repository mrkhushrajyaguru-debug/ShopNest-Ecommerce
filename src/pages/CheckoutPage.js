import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import CheckoutSteps from '../components/Checkout/CheckoutSteps';
import ShippingForm from '../components/Checkout/ShippingForm';
import PaymentForm from '../components/Checkout/PaymentForm';
import ReviewOrder from '../components/Checkout/ReviewOrder';
import CartSummary from '../components/Cart/CartSummary';
import { createOrderId } from '../utils/format';
import '../components/Checkout/Checkout.css';
import '../components/Cart/Cart.css';

const DRAFT_KEY = 'shopnest:checkoutDraft'; // sessionStorage – survives refresh, not tab close

/**
 * CheckoutPage – /checkout (protected route).
 * Holds the multi-step state: step index + shipping + payment data.
 * Card details are deliberately NOT saved in the draft.
 */
export default function CheckoutPage() {
  const { items, totals, coupon, clearCart } = useCart();
  const { user, saveOrder } = useAuth();
  const navigate = useNavigate();

  const draft = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
    } catch {
      return {};
    }
  })();

  const [step, setStep] = useState(draft.step && draft.step < 2 ? draft.step : 0);
  const [shipping, setShipping] = useState(
    draft.shipping || { fullName: user?.name || '', email: user?.email || '', phone: '', address: '', city: '', state: '', zip: '', country: 'India' }
  );
  const [payment, setPayment] = useState({ method: 'card', cardName: '', cardNumber: '', expiry: '', cvv: '' });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step, shipping }));
  }, [step, shipping]);

  // Move focus to the top of each new step (helps keyboard & screen-reader users)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  if (items.length === 0 && !placing) return <Navigate to="/cart" replace />;

  const placeOrder = async () => {
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 1200)); // simulate payment processing
    const order = {
      id: createOrderId(),
      createdAt: new Date().toISOString(),
      status: 'Processing',
      items,
      totals,
      coupon: coupon?.code ?? null,
      shipping,
      payment: payment.method === 'cod' ? { method: 'Cash on delivery' } : { method: 'Card', last4: payment.cardNumber.replace(/\D/g, '').slice(-4) },
    };
    saveOrder(order);
    sessionStorage.removeItem(DRAFT_KEY);
    navigate(`/order-success/${order.id}`, { replace: true, state: { order } });
    clearCart();
  };

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Checkout</h1>
          <p>Signed in as {user.email}</p>
        </div>
      </div>
      <CheckoutSteps current={step} />

      <div className="two-col">
        <div>
          {step === 0 && (
            <ShippingForm initialValues={shipping} onSubmit={(v) => { setShipping(v); setStep(1); }} />
          )}
          {step === 1 && (
            <PaymentForm initialValues={payment} onBack={() => setStep(0)} onSubmit={(v) => { setPayment(v); setStep(2); }} />
          )}
          {step === 2 && (
            <ReviewOrder items={items} shipping={shipping} payment={payment} placing={placing}
              onEdit={setStep} onBack={() => setStep(1)} onPlaceOrder={placeOrder} />
          )}
        </div>
        <CartSummary compact={step === 2} />
      </div>
    </div>
  );
}
