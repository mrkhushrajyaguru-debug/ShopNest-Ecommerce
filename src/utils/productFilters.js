/** Pure functions to filter and sort a product list. */

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'popular', label: 'Most Reviewed' },
  { id: 'name', label: 'Name: A → Z' },
];

export function filterProducts(products, { category = 'all', search = '', minPrice = 0, maxPrice = Infinity, minRating = 0 } = {}) {
  const q = search.trim().toLowerCase();
  return products.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      p.price >= minPrice &&
      p.price <= maxPrice &&
      p.rating.rate >= minRating &&
      (!q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
  );
}

export function sortProducts(products, sortBy = 'featured') {
  const list = [...products]; // never mutate the original array
  switch (sortBy) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'rating':
      return list.sort((a, b) => b.rating.rate - a.rating.rate || b.rating.count - a.rating.count);
    case 'popular':
      return list.sort((a, b) => b.rating.count - a.rating.count);
    case 'name':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return list; // API order
  }
}

/** Products in the same category, excluding the current one. */
export function getRelated(products, product, limit = 4) {
  if (!product) return [];
  return products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit);
}
