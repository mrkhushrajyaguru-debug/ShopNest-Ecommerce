/**
 * validation.js – form validation rules.
 * Each validator returns an error message string, or '' when valid.
 * Keeping rules in one place means the same logic is used by the
 * login, register and checkout forms – and is easy to unit-test.
 */

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

/** Luhn checksum – the algorithm used by real card numbers. */
export function luhnCheck(cardNumber) {
  const digits = String(cardNumber).replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function detectCardBrand(cardNumber) {
  const n = String(cardNumber).replace(/\D/g, '');
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^6/.test(n)) return 'RuPay / Discover';
  return '';
}

/** "4242424242424242" → "4242 4242 4242 4242" */
export const formatCardNumber = (v) =>
  String(v)
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

/** "1228" → "12/28" */
export function formatExpiry(v) {
  const d = String(v).replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function isExpiryValid(mmYY, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmYY);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  // card is valid until the END of its expiry month
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth >= now;
}

/* ---------- form-level validators ---------- */

export function validateShipping(v) {
  const e = {};
  if (!v.fullName?.trim() || v.fullName.trim().length < 3) e.fullName = 'Enter your full name.';
  if (!isEmail(v.email || '')) e.email = 'Enter a valid email address.';
  if (!/^\+?[\d\s-]{10,15}$/.test(v.phone || '')) e.phone = 'Enter a valid phone number (10–15 digits).';
  if (!v.address?.trim() || v.address.trim().length < 6) e.address = 'Enter your street address.';
  if (!v.city?.trim()) e.city = 'Enter your city.';
  if (!v.state?.trim()) e.state = 'Enter your state.';
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(v.zip || '')) e.zip = 'Enter a valid postal / PIN code.';
  if (!v.country) e.country = 'Choose a country.';
  return e;
}

export function validatePayment(v) {
  const e = {};
  if (v.method === 'cod') return e; // cash on delivery needs no card details
  if (!v.cardName?.trim()) e.cardName = 'Enter the name on the card.';
  if (!luhnCheck(v.cardNumber || '')) e.cardNumber = 'Enter a valid card number.';
  if (!isExpiryValid(v.expiry || '')) e.expiry = 'Enter a future expiry date (MM/YY).';
  const cvvLength = detectCardBrand(v.cardNumber) === 'Amex' ? 4 : 3;
  if (!new RegExp(`^\\d{${cvvLength}}$`).test(v.cvv || '')) e.cvv = `Enter the ${cvvLength}-digit security code.`;
  return e;
}

export function validateLogin(v) {
  const e = {};
  if (!isEmail(v.email || '')) e.email = 'Enter a valid email address.';
  if (!v.password) e.password = 'Enter your password.';
  return e;
}

export function passwordStrength(pw = '') {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return { score, label: ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
}

export function validateRegister(v) {
  const e = {};
  if (!v.name?.trim() || v.name.trim().length < 2) e.name = 'Enter your name.';
  if (!isEmail(v.email || '')) e.email = 'Enter a valid email address.';
  if ((v.password || '').length < 8) e.password = 'Use at least 8 characters.';
  else if (passwordStrength(v.password).score < 2) e.password = 'Add upper-case letters, numbers or symbols.';
  if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
  if (!v.terms) e.terms = 'Please accept the terms.';
  return e;
}
