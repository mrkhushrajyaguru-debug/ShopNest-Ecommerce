import { useState } from 'react';
import FormField from './FormField';
import { validatePayment, formatCardNumber, formatExpiry, detectCardBrand } from '../../utils/validation';
import { Icon } from '../common';

/**
 * PaymentForm – step 2. Card details are validated with the Luhn algorithm
 * and an expiry-date check. Nothing is sent anywhere: this is a simulation.
 * Test card: 4242 4242 4242 4242 · any future date · any 3 digits.
 */
export default function PaymentForm({ initialValues, onSubmit, onBack }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = validatePayment(values);
  const show = (name) => (touched[name] || submitted) && errors[name];
  const brand = detectCardBrand(values.cardNumber);

  const set = (name, formatter = (x) => x) => (e) => setValues((v) => ({ ...v, [name]: formatter(e.target.value) }));
  const blur = (name) => () => setTouched((t) => ({ ...t, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const firstError = Object.keys(errors)[0];
    if (firstError) return document.getElementById(firstError)?.focus();
    onSubmit(values);
  };

  return (
    <form className="checkout-card" onSubmit={handleSubmit} noValidate aria-labelledby="pay-title">
      <h2 id="pay-title" className="checkout-card-title">
        <Icon name="card" /> Payment method
      </h2>

      <div className="pay-methods" role="radiogroup" aria-label="Payment method">
        {[
          { id: 'card', title: 'Credit / Debit card', sub: 'Visa, Mastercard, RuPay, Amex', icon: 'card' },
          { id: 'cod', title: 'Cash on delivery', sub: 'Pay when your order arrives', icon: 'truck' },
        ].map((m) => (
          <label key={m.id} className={`pay-method ${values.method === m.id ? 'is-active' : ''}`}>
            <input type="radio" name="method" value={m.id} checked={values.method === m.id} onChange={set('method')} />
            <Icon name={m.icon} size={22} />
            <span>
              <strong>{m.title}</strong>
              <small>{m.sub}</small>
            </span>
          </label>
        ))}
      </div>

      {values.method === 'card' && (
        <div className="form-grid">
          <FormField id="cardName" label="Name on card" className="span-2" autoComplete="cc-name" value={values.cardName}
            onChange={set('cardName')} onBlur={blur('cardName')} error={show('cardName')} />
          <FormField id="cardNumber" label="Card number" className="span-2" error={show('cardNumber')}
            hint="Test card: 4242 4242 4242 4242">
            <div className="card-input">
              <input id="cardNumber" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456"
                value={values.cardNumber} onChange={set('cardNumber', formatCardNumber)} onBlur={blur('cardNumber')}
                aria-invalid={Boolean(show('cardNumber'))} aria-describedby={show('cardNumber') ? 'cardNumber-error' : 'cardNumber-hint'} />
              {brand && <span className="card-brand">{brand}</span>}
            </div>
          </FormField>
          <FormField id="expiry" label="Expiry (MM/YY)" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY"
            value={values.expiry} onChange={set('expiry', formatExpiry)} onBlur={blur('expiry')} error={show('expiry')} />
          <FormField id="cvv" label="Security code (CVV)" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="•••"
            maxLength={4} value={values.cvv} onChange={set('cvv', (v) => v.replace(/\D/g, ''))} onBlur={blur('cvv')} error={show('cvv')} />
        </div>
      )}

      <p className="secure-note">
        <Icon name="lock" size={15} /> This is a demo store – no real payment is made and card details are never stored.
      </p>

      <div className="checkout-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <Icon name="chevronLeft" size={18} /> Back
        </button>
        <button type="submit" className="btn btn-primary btn-lg">
          Review order <Icon name="arrowRight" size={18} />
        </button>
      </div>
    </form>
  );
}
