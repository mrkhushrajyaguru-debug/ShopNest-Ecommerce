/** Formatting helpers used across the app. */

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatPrice = (value) => currency.format(Number(value) || 0);

const CATEGORY_LABELS = { jewelery: 'Jewelry' }; // FakeStoreAPI spells it "jewelery"

/** "men's clothing" → "Men's Clothing" (capitalise each word, not letters after an apostrophe) */
export const formatCategory = (category = '') =>
  CATEGORY_LABELS[category] ??
  category
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Short, readable order number like "SN-7K2QX9" */
export function createOrderId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `SN-${id}`;
}
