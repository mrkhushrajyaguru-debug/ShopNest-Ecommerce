/**
 * useProducts / useProduct – data-fetching hooks.
 * ------------------------------------------------------------
 * Wrap the API calls in a reusable { data, loading, error, retry } shape
 * so pages don't repeat fetch logic. The effect's cleanup aborts the
 * request (and ignores its result) if the component unmounts first –
 * this prevents "state update on an unmounted component" bugs.
 */
import { useState, useEffect, useCallback } from 'react';
import { getProducts, getProduct, isUsingFallback, clearApiCache } from '../services/api';

function useAsync(loader, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    loader(controller.signal)
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((error) => !cancelled && setState({ data: null, loading: false, error }));

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const retry = useCallback(() => {
    clearApiCache();
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}

/** All products. */
export default function useProducts() {
  const { data, loading, error, retry } = useAsync(() => getProducts(), []);
  return { products: data ?? [], loading, error, retry, offline: !loading && isUsingFallback() };
}

/** One product by id (from the URL). */
export function useProduct(id) {
  const { data, loading, error, retry } = useAsync(() => getProduct(id), [id]);
  return { product: data, loading, error, retry };
}
