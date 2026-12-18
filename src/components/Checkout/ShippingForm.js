import { useState } from 'react';
import FormField from './FormField';
import { validateShipping } from '../../utils/validation';
import { Icon } from '../common';

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'United Arab Emirates', 'Singapore'];

/**
 * ShippingForm – step 1.
 * Validation strategy:
 *   • errors appear after a field is left ("touched") – not while typing the first time
 *   • once shown, an error updates live as the user fixes it
 *   • on submit, every field is validated and focus moves to the first error
 */
export default function ShippingForm({ initialValues, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = validateShipping(values);
  const show = (name) => (touched[name] || submitted) && errors[name];

  const bind = (name) => ({
    id: name,
    value: values[name] ?? '',
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    error: show(name),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }
    onSubmit(values);
  };

  return (
    <form className="checkout-card" onSubmit={handleSubmit} noValidate aria-labelledby="ship-title">
      <h2 id="ship-title" className="checkout-card-title">
        <Icon name="truck" /> Shipping details
      </h2>
      <div className="form-grid">
        <FormField label="Full name" autoComplete="name" className="span-2" {...bind('fullName')} />
        <FormField label="Email" type="email" autoComplete="email" {...bind('email')} />
        <FormField label="Phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" {...bind('phone')} />
        <FormField label="Street address" autoComplete="street-address" className="span-2" placeholder="House no., street, area" {...bind('address')} />
        <FormField label="City" autoComplete="address-level2" {...bind('city')} />
        <FormField label="State / Province" autoComplete="address-level1" {...bind('state')} />
        <FormField label="Postal / PIN code" autoComplete="postal-code" inputMode="numeric" {...bind('zip')} />
        <FormField label="Country" as="select" autoComplete="country-name" {...bind('country')}>
          <select id="country" value={values.country} onChange={(e) => setValues((v) => ({ ...v, country: e.target.value }))}
            onBlur={() => setTouched((t) => ({ ...t, country: true }))} aria-invalid={Boolean(show('country'))}>
            <option value="">Select a country</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </FormField>
      </div>
      <div className="checkout-actions">
        <span />
        <button type="submit" className="btn btn-primary btn-lg">
          Continue to payment <Icon name="arrowRight" size={18} />
        </button>
      </div>
    </form>
  );
}
