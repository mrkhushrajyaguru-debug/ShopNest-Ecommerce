import { useState } from 'react';
import { Icon } from '../common';
import { formatCategory, formatPrice } from '../../utils/format';

const RATING_OPTIONS = [4, 3, 2];

/** ProductFilters – category, price and rating filters (collapsible on mobile). */
export default function ProductFilters({ categories, filters, priceCeiling, onChange, onReset, activeCount, products }) {
  const [open, setOpen] = useState(false);
  const countFor = (cat) => (cat === 'all' ? products.length : products.filter((p) => p.category === cat).length);
  const price = filters.maxPrice === Infinity ? priceCeiling : filters.maxPrice;

  return (
    <aside className={`filters ${open ? 'is-open' : ''}`} aria-label="Product filters">
      <button type="button" className="filters-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon name="filter" size={18} /> Filters {activeCount > 0 && <span className="filters-badge">{activeCount}</span>}
        <Icon name="chevronDown" size={18} className="filters-chevron" />
      </button>

      <div className="filters-body">
        <div className="filters-head">
          <h2>Filters</h2>
          {activeCount > 0 && (
            <button type="button" className="link-btn" onClick={onReset}>Clear all</button>
          )}
        </div>

        <fieldset className="filter-group">
          <legend>Category</legend>
          {['all', ...categories].map((cat) => (
            <label key={cat} className={`filter-option ${filters.category === cat ? 'is-active' : ''}`}>
              <input type="radio" name="category" value={cat} checked={filters.category === cat} onChange={() => onChange('category', cat)} />
              <span>{cat === 'all' ? 'All products' : formatCategory(cat)}</span>
              <span className="filter-count">{countFor(cat)}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="filter-group">
          <legend>Max price</legend>
          <input
            type="range"
            className="price-range"
            min="10"
            max={priceCeiling}
            step="5"
            value={price}
            onChange={(e) => {
              const v = Number(e.target.value);
              onChange('max', v >= priceCeiling ? '' : v);
            }}
            aria-valuetext={formatPrice(price)}
            aria-label="Maximum price"
            style={{ '--pct': `${((price - 10) / (priceCeiling - 10)) * 100}%` }}
          />
          <div className="price-labels">
            <span>$10</span>
            <strong>{filters.maxPrice === Infinity ? 'Any price' : `Up to ${formatPrice(price)}`}</strong>
          </div>
        </fieldset>

        <fieldset className="filter-group">
          <legend>Customer rating</legend>
          {RATING_OPTIONS.map((r) => (
            <label key={r} className={`filter-option ${filters.minRating === r ? 'is-active' : ''}`}>
              <input type="radio" name="rating" checked={filters.minRating === r} onChange={() => onChange('rating', r)} />
              <span className="filter-stars" aria-hidden="true">{'★'.repeat(r)}<span>{'★'.repeat(5 - r)}</span></span>
              <span>&amp; up</span>
            </label>
          ))}
          <label className={`filter-option ${filters.minRating === 0 ? 'is-active' : ''}`}>
            <input type="radio" name="rating" checked={filters.minRating === 0} onChange={() => onChange('rating', 0)} />
            <span>Any rating</span>
          </label>
        </fieldset>
      </div>
    </aside>
  );
}
