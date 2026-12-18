/**
 * fallbackProducts.js
 * ------------------------------------------------------------
 * A local copy of a FakeStoreAPI-style catalogue (same shape, same ids).
 * Used ONLY when the real API can't be reached (offline, API down,
 * blocked network), so the shop never shows a blank page.
 * Images are local illustrations in /public/images/products.
 */
const img = (name) => `${process.env.PUBLIC_URL || ''}/images/products/${name}.svg`;

const fallbackProducts = [
  { id: 1, title: 'Fjallraven – Foldsack No. 1 Backpack, Fits 15" Laptops', price: 109.95, category: "men's clothing", image: img('backpack'), rating: { rate: 3.9, count: 120 },
    description: 'Durable everyday backpack with a padded sleeve for laptops up to 15 inches. Perfect for daily commutes and weekend walks in the forest.' },
  { id: 2, title: 'Mens Casual Premium Slim Fit T-Shirts', price: 22.3, category: "men's clothing", image: img('tshirt-slate'), rating: { rate: 4.1, count: 259 },
    description: 'Slim-fitting style with contrast raglan long sleeves and a three-button henley placket. Light, breathable fabric for everyday comfort.' },
  { id: 3, title: 'Mens Cotton Jacket', price: 55.99, category: "men's clothing", image: img('jacket-olive'), rating: { rate: 4.7, count: 500 },
    description: 'Great outerwear for spring, autumn and winter. Suitable for hiking, camping, travelling and other outdoor activities.' },
  { id: 4, title: 'Mens Casual Slim Fit', price: 15.99, category: "men's clothing", image: img('tshirt-navy'), rating: { rate: 2.1, count: 430 },
    description: 'Casual slim-fit tee. Colour may vary slightly between screen and product. Check the size chart before ordering.' },
  { id: 5, title: "John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet", price: 695, category: 'jewelery', image: img('bracelet-gold'), rating: { rate: 4.6, count: 400 },
    description: 'Inspired by the mythical water dragon that protects the ocean’s pearl. Wear facing inward to be bestowed with love and abundance.' },
  { id: 6, title: 'Solid Gold Petite Micropave', price: 168, category: 'jewelery', image: img('ring-gold'), rating: { rate: 3.9, count: 70 },
    description: 'Satisfaction guaranteed. Return or exchange any order within 30 days. Designed and sold by Hafeez Center.' },
  { id: 7, title: 'White Gold Plated Princess', price: 9.99, category: 'jewelery', image: img('ring-silver'), rating: { rate: 3.0, count: 400 },
    description: 'Classic created wedding engagement solitaire diamond promise ring. A thoughtful gift for engagements, anniversaries and Valentine’s Day.' },
  { id: 8, title: 'Pierced Owl Rose Gold Plated Stainless Steel Double', price: 10.99, category: 'jewelery', image: img('ring-rose'), rating: { rate: 1.9, count: 100 },
    description: 'Rose gold plated double flared tunnel plug earrings. Made of 316L stainless steel.' },
  { id: 9, title: 'WD 2TB Elements Portable External Hard Drive – USB 3.0', price: 64, category: 'electronics', image: img('hdd-black'), rating: { rate: 3.3, count: 203 },
    description: 'USB 3.0 and USB 2.0 compatible. Fast data transfers, improved PC performance and high capacity storage.' },
  { id: 10, title: 'SanDisk SSD PLUS 1TB Internal SSD – SATA III 6 Gb/s', price: 109, category: 'electronics', image: img('ssd-red'), rating: { rate: 2.9, count: 470 },
    description: 'Easy upgrade for faster boot-up, shutdown, application load and response. Read/write speeds up to 535MB/s and 350MB/s.' },
  { id: 11, title: 'Silicon Power 256GB SSD 3D NAND A55 SLC Cache Performance Boost SATA III 2.5"', price: 109, category: 'electronics', image: img('ssd-blue'), rating: { rate: 4.8, count: 319 },
    description: '3D NAND flash delivers high transfer speeds. Remarkable transfer speeds that enable faster bootup and improved overall system performance.' },
  { id: 12, title: 'WD 4TB Gaming Drive Works with PlayStation 4 Portable External Hard Drive', price: 114, category: 'electronics', image: img('hdd-blue'), rating: { rate: 4.8, count: 400 },
    description: 'Expand your PS4 gaming experience. Play anywhere with fast and easy setup. Sleek design with high capacity.' },
  { id: 13, title: 'Acer SB220Q bi 21.5 inches Full HD (1920 x 1080) IPS Ultra-Thin', price: 599, category: 'electronics', image: img('monitor'), rating: { rate: 2.9, count: 250 },
    description: '21.5-inch Full HD widescreen IPS display with Radeon FreeSync technology. Zero-frame design and ultra-thin profile.' },
  { id: 14, title: 'Samsung 49-Inch CHG90 144Hz Curved Gaming Monitor – Super Ultrawide QLED', price: 999.99, category: 'electronics', image: img('monitor-wide'), rating: { rate: 2.2, count: 140 },
    description: '49-inch super ultrawide 32:9 curved gaming monitor with dual 27-inch screen side by side. Quantum dot (QLED) technology and HDR support.' },
  { id: 15, title: "BIYLACLESEN Women's 3-in-1 Snowboard Jacket Winter Coats", price: 56.99, category: "women's clothing", image: img('jacket-purple'), rating: { rate: 2.6, count: 235 },
    description: 'Detachable liner fabric, warm fleece. Three-in-one design for all-season wear: wear the outer shell, the inner fleece, or both together.' },
  { id: 16, title: "Lock and Love Women's Removable Hooded Faux Leather Moto Biker Jacket", price: 29.95, category: "women's clothing", image: img('jacket-black'), rating: { rate: 2.9, count: 340 },
    description: '100% polyurethane shell, 100% polyester lining. Faux leather material for style and comfort, with a removable hood.' },
  { id: 17, title: 'Rain Jacket Women Windbreaker Striped Climbing Raincoats', price: 39.99, category: "women's clothing", image: img('jacket-red'), rating: { rate: 3.8, count: 679 },
    description: 'Lightweight, perfect for trips or casual wear. Long sleeves with a hood and adjustable drawstring waist.' },
  { id: 18, title: "MBJ Women's Solid Short Sleeve Boat Neck V", price: 9.85, category: "women's clothing", image: img('tshirt-white'), rating: { rate: 4.7, count: 130 },
    description: '95% rayon, 5% spandex. Lightweight fabric with great stretch for comfort, ribbed on sleeves and neckline.' },
  { id: 19, title: "Opna Women's Short Sleeve Moisture", price: 7.95, category: "women's clothing", image: img('tshirt-pink'), rating: { rate: 4.5, count: 146 },
    description: '100% polyester, machine wash. Lightweight, roomy and highly breathable with moisture-wicking fabric.' },
  { id: 20, title: 'DANVOUY Womens T Shirt Casual Cotton Short', price: 12.99, category: "women's clothing", image: img('tshirt-teal'), rating: { rate: 3.6, count: 145 },
    description: '95% cotton, 5% spandex. Casual short sleeve top with letter print, suitable for summer, autumn and daily wear.' },
];

export default fallbackProducts;
