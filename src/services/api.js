/**
 * api.js – the ONLY file that talks to the network.
 * ------------------------------------------------------------
 * Base URL: https://fakestoreapi.com  (free, no API key)
 *
 *   GET /products              → all products
 *   GET /products/:id          → one product
 *   GET /products/categories   → list of category names
 *
 * Features:
 *   • async/await with a timeout (AbortController)
 *   • typed errors (ApiError) so the UI can show good messages
 *   • in-memory cache – each endpoint is fetched once per session
 *   • automatic fallback to a local catalogue if the API is unreachable
 */
import fallbackProducts from './fallbackProducts';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://fakestoreapi.com';
const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const cache = new Map(); // url → Promise (also de-duplicates parallel requests)
let usingFallback = false;
export const isUsingFallback = () => usingFallback;
export const clearApiCache = () => {
  cache.clear();
  usingFallback = false;
};

/** GET JSON with timeout + error handling. */
async function request(path, { signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal: controller.signal });
    if (!res.ok) throw new ApiError(res.status === 404 ? 'Not found' : `Server error (${res.status})`, res.status);
    const text = await res.text();
    if (!text) throw new ApiError('Not found', 404); // FakeStoreAPI returns an empty body for unknown ids
    return JSON.parse(text);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (signal?.aborted) throw err; // the component unmounted – let the caller ignore it
    throw new ApiError(controller.signal.aborted ? 'Request timed out' : 'Network error');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

/** Run a request once and remember the promise. Failed requests are not cached. */
function cached(key, loader) {
  if (!cache.has(key)) {
    const promise = loader().catch((err) => {
      cache.delete(key);
      throw err;
    });
    cache.set(key, promise);
  }
  return cache.get(key);
}

/** Normalise a product so the UI can rely on every field existing. */
export function normalizeProduct(p) {
  return {
    id: Number(p.id),
    title: String(p.title ?? 'Untitled product'),
    price: Number(p.price) || 0,
    description: String(p.description ?? ''),
    category: String(p.category ?? 'other'),
    image: p.image || '',
    rating: { rate: Number(p.rating?.rate) || 0, count: Number(p.rating?.count) || 0 },
  };
}

export function getProducts() {
  return cached('products', async () => {
    try {
      const data = await request('/products');
      usingFallback = false;
      return data.map(normalizeProduct);
    } catch (err) {
      if (err.status === 404) throw err;
      console.warn('[api] FakeStoreAPI unreachable – using local catalogue.', err.message);
      usingFallback = true;
      return fallbackProducts.map(normalizeProduct);
    }
  });
}

export async function getProduct(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) throw new ApiError('Not found', 404);

  // If the full list is already loaded, reuse it – no extra request needed
  if (cache.has('products')) {
    const list = await cache.get('products').catch(() => null);
    const hit = list?.find((p) => p.id === numericId);
    if (hit) return hit;
  }
  if (usingFallback) {
    const local = fallbackProducts.find((p) => p.id === numericId);
    if (local) return normalizeProduct(local);
    throw new ApiError('Not found', 404);
  }
  return cached(`product:${numericId}`, async () => {
    try {
      return normalizeProduct(await request(`/products/${numericId}`));
    } catch (err) {
      const local = fallbackProducts.find((p) => p.id === numericId);
      if (err.status !== 404 && local) {
        usingFallback = true;
        return normalizeProduct(local);
      }
      throw err;
    }
  });
}

export async function getCategories() {
  const products = await getProducts();
  return [...new Set(products.map((p) => p.category))].sort();
}
