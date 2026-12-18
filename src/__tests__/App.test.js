import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProviders, AppRoutes, Layout } from '../App';
import { clearApiCache } from '../services/api';

const PRODUCTS = [
  { id: 1, title: 'Explorer Backpack', price: 109.95, description: 'Bag', category: "men's clothing", image: '/a.svg', rating: { rate: 3.9, count: 120 } },
  { id: 2, title: 'Gold Ring', price: 168, description: 'Ring', category: 'jewelery', image: '/b.svg', rating: { rate: 4.6, count: 70 } },
];

function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppProviders>
        <Layout>
          <AppRoutes />
        </Layout>
      </AppProviders>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  clearApiCache();
  global.fetch = jest.fn((url) => {
    const id = url.match(/products\/(\d+)$/)?.[1];
    const body = id ? JSON.stringify(PRODUCTS.find((p) => p.id === Number(id)) ?? '') : JSON.stringify(PRODUCTS);
    return Promise.resolve({ ok: true, status: 200, text: async () => (body === '""' ? '' : body) });
  });
});

test('TC-I1 home page loads products from the API', async () => {
  renderApp('/');
  expect(await screen.findByRole('link', { name: 'Explorer Backpack' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Gold Ring' })).toBeInTheDocument();
});

test('TC-I2 "Add" updates the cart badge and persists the cart', async () => {
  const user = userEvent.setup();
  renderApp('/');
  await user.click(await screen.findByRole('button', { name: /add explorer backpack to cart/i }));
  expect(await screen.findByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('shopnest:cart')).items[0].id).toBe(1);
});

test('TC-I3 category filter from the URL', async () => {
  renderApp('/?category=jewelery');
  expect(await screen.findByRole('link', { name: 'Gold Ring' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Explorer Backpack' })).not.toBeInTheDocument();
});

test('TC-I4 product detail page via dynamic route /products/:id', async () => {
  renderApp('/products/2');
  expect(await screen.findByRole('heading', { level: 1, name: 'Gold Ring' })).toBeInTheDocument();
  expect(screen.getByText('$168.00')).toBeInTheDocument();
});

test('TC-I5 unknown product shows a not-found message', async () => {
  renderApp('/products/999');
  expect(await screen.findByText('Product not found')).toBeInTheDocument();
});

test('TC-I6 /checkout is protected – guests are redirected to login', async () => {
  localStorage.setItem('shopnest:cart', JSON.stringify({ items: [{ ...PRODUCTS[0], quantity: 1 }], coupon: null }));
  renderApp('/checkout');
  expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  expect(screen.getByText(/please sign in to complete your purchase/i)).toBeInTheDocument();
});

test('TC-I7 cart page: change quantity, apply coupon, see totals', async () => {
  const user = userEvent.setup();
  localStorage.setItem('shopnest:cart', JSON.stringify({ items: [{ ...PRODUCTS[0], quantity: 1 }], coupon: null }));
  renderApp('/cart');
  await screen.findByRole('heading', { name: 'Shopping cart' });
  await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
  const cartList = screen.getByRole('list', { name: 'Cart items' });
  expect(within(cartList).getByText('$219.90')).toBeInTheDocument(); // line total 2 × 109.95
  await user.type(screen.getByLabelText('Coupon code'), 'SAVE10');
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  const summary = screen.getByRole('region', { name: 'Order summary' });
  expect(within(summary).getByText('−$21.99')).toBeInTheDocument();
});

test('TC-I8 checkout shows validation errors for an empty shipping form', async () => {
  const user = userEvent.setup();
  localStorage.setItem('shopnest:cart', JSON.stringify({ items: [{ ...PRODUCTS[0], quantity: 1 }], coupon: null }));
  localStorage.setItem('shopnest:session', JSON.stringify({ name: 'Keval', email: 'k@example.com' }));
  renderApp('/checkout');
  await user.click(await screen.findByRole('button', { name: /continue to payment/i }));
  expect(screen.getByText('Enter a valid phone number (10–15 digits).')).toBeInTheDocument();
  expect(screen.getByText('Enter your street address.')).toBeInTheDocument();
});

test('TC-I9 unknown URL shows the 404 page', async () => {
  renderApp('/does-not-exist');
  expect(await screen.findByText('Page not found')).toBeInTheDocument();
});
