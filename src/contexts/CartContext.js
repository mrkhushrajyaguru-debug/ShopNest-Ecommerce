/**
 * CartContext – global shopping-cart state.
 * ------------------------------------------------------------
 * Pattern: Context API + useReducer
 *   • the reducer is a pure function: (state, action) → new state
 *   • components dispatch actions through small helper functions
 *   • the cart is saved to Local Storage on every change
 *
 * Any component can read the cart with:
 *   const { items, totals, addToCart } = useCart();      // recommended
 *   const { addToCart } = useContext(CartContext);        // also works (sample code)
 */
import { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import { calculateTotals } from '../utils/cartMath';
import { KEYS, readJSON, writeJSON } from '../utils/storage';

export const MAX_QUANTITY = 10;
export const CartContext = createContext(null);

const initialState = { items: [], coupon: null };

/* ---------------- reducer ---------------- */
export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action;
      const qty = Math.max(1, item.quantity || 1);
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) => (i.id === item.id ? { ...i, quantity: Math.min(MAX_QUANTITY, i.quantity + qty) } : i)),
        };
      }
      return { ...state, items: [...state.items, { ...item, quantity: Math.min(MAX_QUANTITY, qty) }] };
    }
    case 'UPDATE_QUANTITY': {
      const quantity = Math.min(MAX_QUANTITY, Math.floor(action.quantity));
      if (quantity <= 0) return { ...state, items: state.items.filter((i) => i.id !== action.id) };
      return { ...state, items: state.items.map((i) => (i.id === action.id ? { ...i, quantity } : i)) };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case 'APPLY_COUPON':
      return { ...state, coupon: action.coupon };
    case 'REMOVE_COUPON':
      return { ...state, coupon: null };
    case 'CLEAR_CART':
      return initialState;
    default:
      return state;
  }
}

/** Load and sanity-check the saved cart. */
function loadCart() {
  const saved = readJSON(KEYS.CART, initialState);
  if (!saved || !Array.isArray(saved.items)) return initialState;
  return {
    coupon: saved.coupon ?? null,
    items: saved.items.filter((i) => i && i.id != null && Number(i.price) >= 0 && i.quantity > 0),
  };
}

/* ---------------- provider ---------------- */
export function CartProvider({ children }) {
  // 3rd argument = lazy initializer: Local Storage is read once, before first render
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    writeJSON(KEYS.CART, state);
  }, [state]);

  // Keep carts in sync across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEYS.CART && e.newValue) {
        const next = loadCart();
        dispatch({ type: 'CLEAR_CART' });
        next.items.forEach((item) => dispatch({ type: 'ADD_ITEM', item }));
        if (next.coupon) dispatch({ type: 'APPLY_COUPON', coupon: next.coupon });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /* action helpers (stable identities thanks to useCallback) */
  const addToCart = useCallback(async (item) => {
    dispatch({ type: 'ADD_ITEM', item });
    // Simulate a short server round-trip so the button can show feedback
    await new Promise((r) => setTimeout(r, 250));
  }, []);
  const updateQuantity = useCallback((id, quantity) => dispatch({ type: 'UPDATE_QUANTITY', id, quantity }), []);
  const removeFromCart = useCallback((id) => dispatch({ type: 'REMOVE_ITEM', id }), []);
  const applyCoupon = useCallback((coupon) => dispatch({ type: 'APPLY_COUPON', coupon }), []);
  const removeCoupon = useCallback(() => dispatch({ type: 'REMOVE_COUPON' }), []);
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

  const totals = useMemo(() => calculateTotals(state.items, state.coupon), [state.items, state.coupon]);

  const value = useMemo(
    () => ({
      items: state.items,
      coupon: state.coupon,
      totals,
      addToCart,
      updateQuantity,
      removeFromCart,
      applyCoupon,
      removeCoupon,
      clearCart,
      getQuantity: (id) => state.items.find((i) => i.id === id)?.quantity ?? 0,
    }),
    [state, totals, addToCart, updateQuantity, removeFromCart, applyCoupon, removeCoupon, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
