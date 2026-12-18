import { cartReducer, MAX_QUANTITY } from '../contexts/CartContext';
import { calculateTotals, validateCoupon, COUPONS } from '../utils/cartMath';

const jacket = { id: 3, title: 'Jacket', price: 55.99, image: '', quantity: 1 };
const ssd = { id: 11, title: 'SSD', price: 109, image: '', quantity: 2 };
const empty = { items: [], coupon: null };

describe('cartReducer', () => {
  test('TC-C1 ADD_ITEM adds a new product', () => {
    const s = cartReducer(empty, { type: 'ADD_ITEM', item: jacket });
    expect(s.items).toEqual([{ ...jacket, quantity: 1 }]);
  });
  test('TC-C2 adding the same product increases quantity instead of duplicating', () => {
    let s = cartReducer(empty, { type: 'ADD_ITEM', item: jacket });
    s = cartReducer(s, { type: 'ADD_ITEM', item: { ...jacket, quantity: 2 } });
    expect(s.items).toHaveLength(1);
    expect(s.items[0].quantity).toBe(3);
  });
  test('TC-C3 quantity is capped at MAX_QUANTITY', () => {
    const s = cartReducer(empty, { type: 'ADD_ITEM', item: { ...jacket, quantity: 50 } });
    expect(s.items[0].quantity).toBe(MAX_QUANTITY);
  });
  test('TC-C4 UPDATE_QUANTITY to 0 removes the item', () => {
    let s = cartReducer(empty, { type: 'ADD_ITEM', item: jacket });
    s = cartReducer(s, { type: 'UPDATE_QUANTITY', id: 3, quantity: 0 });
    expect(s.items).toHaveLength(0);
  });
  test('TC-C5 REMOVE_ITEM and CLEAR_CART', () => {
    let s = cartReducer(empty, { type: 'ADD_ITEM', item: jacket });
    s = cartReducer(s, { type: 'ADD_ITEM', item: ssd });
    s = cartReducer(s, { type: 'REMOVE_ITEM', id: 3 });
    expect(s.items.map((i) => i.id)).toEqual([11]);
    expect(cartReducer(s, { type: 'CLEAR_CART' })).toEqual(empty);
  });
  test('TC-C6 reducer never mutates the previous state', () => {
    const before = { items: [{ ...jacket }], coupon: null };
    const frozen = JSON.stringify(before);
    cartReducer(before, { type: 'UPDATE_QUANTITY', id: 3, quantity: 4 });
    expect(JSON.stringify(before)).toBe(frozen);
  });
});

describe('calculateTotals', () => {
  test('TC-C7 subtotal, shipping fee and 8% tax below the free-shipping threshold', () => {
    const t = calculateTotals([jacket]);
    expect(t).toMatchObject({ itemCount: 1, subtotal: 55.99, shipping: 9.99, tax: 4.48, total: 70.46 });
    expect(t.amountToFreeShipping).toBe(44.01);
  });
  test('TC-C8 free shipping at $100 or more', () => {
    const t = calculateTotals([ssd]);
    expect(t.subtotal).toBe(218);
    expect(t.shipping).toBe(0);
  });
  test('TC-C9 percentage coupon is applied before tax', () => {
    const t = calculateTotals([ssd], COUPONS.SAVE10);
    expect(t.discount).toBe(21.8);
    expect(t.tax).toBe(15.7); // 8% of 196.20
    expect(t.total).toBe(211.9);
  });
  test('TC-C10 empty cart costs nothing', () => {
    expect(calculateTotals([])).toMatchObject({ subtotal: 0, shipping: 0, total: 0 });
  });
  test('TC-C11 coupon validation', () => {
    expect(validateCoupon('save10', 50).coupon.code).toBe('SAVE10');
    expect(validateCoupon('NOPE', 50).error).toMatch(/not valid/);
    expect(validateCoupon('WELCOME5', 10).error).toMatch(/at least/);
  });
});
