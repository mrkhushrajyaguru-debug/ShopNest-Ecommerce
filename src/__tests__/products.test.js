import { filterProducts, sortProducts, getRelated } from '../utils/productFilters';
import { normalizeProduct, getProducts, getProduct, clearApiCache, isUsingFallback } from '../services/api';
import { formatCategory } from '../utils/format';

const list = [
  { id: 1, title: 'Backpack', price: 109.95, category: "men's clothing", rating: { rate: 3.9, count: 120 } },
  { id: 2, title: 'Gold ring', price: 168, category: 'jewelery', rating: { rate: 4.6, count: 70 } },
  { id: 3, title: 'SSD drive', price: 64, category: 'electronics', rating: { rate: 4.8, count: 400 } },
  { id: 4, title: 'Monitor', price: 599, category: 'electronics', rating: { rate: 2.9, count: 250 } },
];

test('TC-P1 filter by category, price, rating and search', () => {
  expect(filterProducts(list, { category: 'electronics' }).map((p) => p.id)).toEqual([3, 4]);
  expect(filterProducts(list, { maxPrice: 110 }).map((p) => p.id)).toEqual([1, 3]);
  expect(filterProducts(list, { minRating: 4 }).map((p) => p.id)).toEqual([2, 3]);
  expect(filterProducts(list, { search: 'RING' }).map((p) => p.id)).toEqual([2]);
});

test('TC-P2 sorting returns a new array in the right order', () => {
  expect(sortProducts(list, 'price-asc').map((p) => p.id)).toEqual([3, 1, 2, 4]);
  expect(sortProducts(list, 'rating')[0].id).toBe(3);
  expect(sortProducts(list, 'featured')).not.toBe(list);
});

test('TC-P3 related products share a category and exclude the current one', () => {
  expect(getRelated(list, list[2]).map((p) => p.id)).toEqual([4]);
});

test('TC-P4 category labels', () => {
  expect(formatCategory("men's clothing")).toBe("Men's Clothing");
  expect(formatCategory('jewelery')).toBe('Jewelry');
});

describe('api service', () => {
  beforeEach(() => clearApiCache());
  afterEach(() => { delete global.fetch; });

  test('TC-P5 normalizeProduct fills missing fields', () => {
    expect(normalizeProduct({ id: '7', title: 'X' })).toMatchObject({ id: 7, price: 0, rating: { rate: 0, count: 0 } });
  });

  test('TC-P6 getProducts returns normalised API data and caches it', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => JSON.stringify([{ id: 1, title: 'A', price: '9.5' }]) });
    const first = await getProducts();
    await getProducts();
    expect(first[0]).toMatchObject({ id: 1, price: 9.5 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(isUsingFallback()).toBe(false);
  });

  test('TC-P7 falls back to the local catalogue when the network fails', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const products = await getProducts();
    expect(products).toHaveLength(20);
    expect(isUsingFallback()).toBe(true);
  });

  test('TC-P8 unknown product id → 404 ApiError', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => '' });
    await expect(getProduct(999)).rejects.toMatchObject({ status: 404 });
    await expect(getProduct('abc')).rejects.toMatchObject({ status: 404 });
  });
});
