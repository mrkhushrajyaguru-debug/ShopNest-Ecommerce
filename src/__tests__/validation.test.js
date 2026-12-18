import { luhnCheck, isExpiryValid, validateShipping, validatePayment, validateRegister, passwordStrength, formatCardNumber, formatExpiry, detectCardBrand } from '../utils/validation';

const goodShipping = { fullName: 'Keval Patel', email: 'keval@example.com', phone: '+91 98765 43210', address: '12 Alkapuri Road', city: 'Vadodara', state: 'Gujarat', zip: '390007', country: 'India' };

test('TC-V1 Luhn accepts real test cards and rejects typos', () => {
  expect(luhnCheck('4242 4242 4242 4242')).toBe(true);
  expect(luhnCheck('5555555555554444')).toBe(true);
  expect(luhnCheck('4242 4242 4242 4241')).toBe(false);
  expect(luhnCheck('1234')).toBe(false);
});

test('TC-V2 expiry must be MM/YY and not in the past', () => {
  const now = new Date(2026, 11, 17);
  expect(isExpiryValid('12/26', now)).toBe(true); // valid until end of Dec 2026
  expect(isExpiryValid('11/26', now)).toBe(false);
  expect(isExpiryValid('13/30', now)).toBe(false);
  expect(isExpiryValid('1230', now)).toBe(false);
});

test('TC-V3 input formatters and card brand detection', () => {
  expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  expect(formatExpiry('1229')).toBe('12/29');
  expect(detectCardBrand('4242')).toBe('Visa');
  expect(detectCardBrand('3782')).toBe('Amex');
});

test('TC-V4 shipping form: valid data has no errors, bad data lists each field', () => {
  expect(validateShipping(goodShipping)).toEqual({});
  const e = validateShipping({ ...goodShipping, email: 'bad', phone: '12', zip: '' });
  expect(Object.keys(e).sort()).toEqual(['email', 'phone', 'zip']);
});

test('TC-V5 payment: cash on delivery needs no card; Amex needs a 4-digit CVV', () => {
  expect(validatePayment({ method: 'cod' })).toEqual({});
  const e = validatePayment({ method: 'card', cardName: 'K', cardNumber: '378282246310005', expiry: '12/30', cvv: '123' });
  expect(e.cvv).toMatch(/4-digit/);
});

test('TC-V6 register: password rules and confirmation', () => {
  const base = { name: 'Keval', email: 'k@example.com', password: 'Shop@2026', confirm: 'Shop@2026', terms: true };
  expect(validateRegister(base)).toEqual({});
  expect(validateRegister({ ...base, password: 'short', confirm: 'short' }).password).toBeTruthy();
  expect(validateRegister({ ...base, confirm: 'other' }).confirm).toMatch(/do not match/);
  expect(passwordStrength('Shop@2026').label).toBe('Strong');
});
