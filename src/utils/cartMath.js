/**
 * cartMath.js – pure functions for cart totals.
 * All money is rounded to cents at the end to avoid floating-point
 * surprises like 0.1 + 0.2 = 0.30000000000000004.
 */

export const FREE_SHIPPING_THRESHOLD = 100;
export const SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.08;

export const COUPONS = {
  SAVE10: { code: 'SAVE10', type: 'percent', value: 10, label: '10% off your order' },
  WELCOME5: { code: 'WELCOME5', type: 'fixed', value: 5, label: '$5 off', minSubtotal: 25 },
  FREESHIP: { code: 'FREESHIP', type: 'shipping', value: 0, label: 'Free shipping' },
};

const round = (n) => Math.round(n * 100) / 100;

/** Check a coupon code. Returns { coupon } or { error }. */
export function validateCoupon(code, subtotal) {
  const coupon = COUPONS[String(code || '').trim().toUpperCase()];
  if (!coupon) return { error: 'This code is not valid.' };
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return { error: `Spend at least $${coupon.minSubtotal} to use ${coupon.code}.` };
  }
  return { coupon };
}

export function calculateTotals(items, coupon = null) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = round(items.reduce((sum, i) => sum + i.price * i.quantity, 0));

  let discount = 0;
  if (coupon?.type === 'percent') discount = round((subtotal * coupon.value) / 100);
  if (coupon?.type === 'fixed') discount = Math.min(coupon.value, subtotal);

  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || coupon?.type === 'shipping';
  const shipping = itemCount === 0 || freeShipping ? 0 : SHIPPING_FEE;
  const tax = round((subtotal - discount) * TAX_RATE);
  const total = round(subtotal - discount + shipping + tax);

  return {
    itemCount,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    amountToFreeShipping: freeShipping ? 0 : round(FREE_SHIPPING_THRESHOLD - subtotal),
  };
}
