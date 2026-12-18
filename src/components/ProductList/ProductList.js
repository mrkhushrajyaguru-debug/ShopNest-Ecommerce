import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard, { ProductCardSkeleton } from '../ProductCard/ProductCard';
import ProductFilters from './ProductFilters';
import { ErrorMessage, EmptyState } from '../common';
import useDebounce from '../../hooks/useDebounce';
import { filterProducts, sortProducts, SORT_OPTIONS } from '../../utils/productFilters';
import { formatCategory } from '../../utils/format';
import './ProductList.css';

/**
 * ProductList – filter sidebar + sort bar + product grid.
 *
 * Filters live in the URL query string (?category=…&sort=…&q=…), so:
 *   • the browser Back button works
 *   • a filtered view can be bookmarked / shared
 *   • the Navbar search and category links can control this list
 */
export default function ProductList({ products, loading, error, onRetry }) {
  const [params, setParams] = useSearchParams();

  const filters = {
    category: params.get('category') || 'all',
    search: params.get('q') || '',
    sort: params.get('sort') || 'featured',
    minRating: Number(params.get('rating')) || 0,
    maxPrice: Number(params.get('max')) || Infinity,
  };
  const debouncedSearch = useDebounce(filters.search, 250);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === 'all' || value == null || value === 0) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const resetFilters = () => setParams({}, { replace: true });

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const priceCeiling = useMemo(() => Math.ceil(Math.max(0, ...products.map((p) => p.price))), [products]);

  // Re-calculate only when the products or filters actually change
  const visible = useMemo(
    () =>
      sortProducts(
        filterProducts(products, {
          category: filters.category,
          search: debouncedSearch,
          minRating: filters.minRating,
          maxPrice: filters.maxPrice,
        }),
        filters.sort
      ),
    [products, filters.category, debouncedSearch, filters.minRating, filters.maxPrice, filters.sort]
  );

  const activeCount = [filters.category !== 'all', filters.search, filters.minRating, filters.maxPrice !== Infinity].filter(Boolean).length;

  if (error) {
    return <ErrorMessage title="Couldn't load products" message={error.message} onRetry={onRetry} />;
  }

  return (
    <div className="catalog">
      <ProductFilters
        categories={categories}
        filters={filters}
        priceCeiling={priceCeiling || 1000}
        onChange={updateParam}
        onReset={resetFilters}
        activeCount={activeCount}
        products={products}
      />

      <div className="catalog-main">
        <div className="catalog-bar">
          <p className="catalog-count" aria-live="polite">
            {loading ? (
              'Loading products…'
            ) : (
              <>
                <strong>{visible.length}</strong> {visible.length === 1 ? 'product' : 'products'}
                {filters.category !== 'all' && <> in <strong>{formatCategory(filters.category)}</strong></>}
                {filters.search && <> for “<strong>{filters.search}</strong>”</>}
              </>
            )}
          </p>
          <label className="catalog-sort">
            <span>Sort by</span>
            <select value={filters.sort} onChange={(e) => updateParam('sort', e.target.value === 'featured' ? '' : e.target.value)}>
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="product-grid" aria-busy="true">
            {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon="search"
            title="No products found"
            message="Try another search term or remove some filters."
            action={<button type="button" className="btn btn-outline" onClick={resetFilters}>Clear all filters</button>}
          />
        ) : (
          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
