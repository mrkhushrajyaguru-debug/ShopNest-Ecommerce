/** Safe Local Storage helpers (never throw, even with corrupted data or storage disabled). */

export const KEYS = {
  CART: 'shopnest:cart',
  USERS: 'shopnest:users',
  SESSION: 'shopnest:session',
  ORDERS: 'shopnest:orders',
};

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
