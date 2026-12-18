# ShopNest - E-commerce Frontend

Week 8 capstone project: Full Frontend Application

ShopNest is an online store frontend built with React 18, React Router 6 and the Context API. Product data comes from FakeStoreAPI. The app has a product catalogue with filters, product detail pages, a shopping cart that is saved in the browser, simulated user accounts and a three-step checkout with form validation.

This project brings together everything from the earlier weeks: HTML and CSS, responsive design, JavaScript, APIs, browser storage and React.

## What the app does

- Home page with a banner, category links and featured products.
- Product catalogue with 20 products from FakeStoreAPI.
- Filters for category, maximum price and minimum rating.
- Search with a short delay while typing (debouncing).
- Six ways to sort products.
- Product detail page with related products.
- Shopping cart: add, remove and change quantities, with coupon codes.
- Cart saved in Local Storage and kept in sync between browser tabs.
- Sign up, log in and log out, simulated with Local Storage.
- Pages that need a logged-in user are protected.
- Three-step checkout (shipping, payment, review) with validation on every field.
- Order confirmation page.
- Notifications for actions like adding to cart.
- Loading skeletons and clear error messages.
- Works on desktop, tablet and mobile.

## Topics covered

| Topic | How it is used in the project |
| --- | --- |
| Routing | React Router handles all pages, including product pages with a dynamic `:id` and protected routes. |
| Global state | `CartContext` (using `useReducer`), `AuthContext` and `ToastContext` share data across the app without passing props through every level. |
| API integration | `services/api.js` calls FakeStoreAPI with async/await, timeouts and caching. `hooks/useProducts.js` gives components the data, loading and error states. |
| Form validation | Checkout fields are checked as the user types and before moving to the next step. |
| Performance | Pages are loaded only when needed (`React.lazy`), and images load lazily. |
| Persistence | Cart and user session are saved in Local Storage. |

## Project structure

```
shopnest/
├── public/
├── src/
│   ├── App.js
│   ├── components/
│   │   ├── Navbar/
│   │   ├── ProductList/
│   │   ├── ProductCard/
│   │   ├── Cart/
│   │   └── Checkout/
│   ├── pages/
│   │   ├── Home.js
│   │   ├── ProductDetail.js
│   │   ├── CartPage.js
│   │   └── CheckoutPage.js
│   ├── contexts/
│   │   ├── CartContext.js
│   │   └── AuthContext.js
│   ├── hooks/
│   │   └── useProducts.js
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   └── styles/
├── screenshots/
├── package.json
└── README.md
```

| Folder | Purpose |
| --- | --- |
| `components/` | Reusable parts of the interface, each in its own folder. |
| `pages/` | One file per page. Each page is loaded only when it is opened. |
| `contexts/` | Shared state for the cart, the logged-in user and notifications. |
| `hooks/` | Custom hooks, such as loading products. |
| `services/` | All calls to FakeStoreAPI. |
| `utils/` | Helpers for validation, prices and formatting. |
| `styles/` | Global styles and design variables. |

## How the data flows

1. A page asks `useProducts` for products.
2. `useProducts` calls `services/api.js`, which fetches from FakeStoreAPI or returns cached data.
3. The page shows a loading skeleton, then the products or an error message.
4. When the user adds a product to the cart, `CartContext` updates the cart and saves it to Local Storage.
5. The cart icon in the navbar updates straight away because it reads from the same context.
6. At checkout, the form is validated step by step. On success the order is shown and the cart is cleared.

## Accessibility and responsive design

- Semantic HTML and clear labels on every control.
- Full keyboard support, including the checkout form.
- Colours with enough contrast.
- Layouts tuned for four screen sizes.

## Tests

There are 38 automated tests written with Jest and React Testing Library. They cover the product list, filters, cart actions, coupons, login, protected routes and checkout validation.

## Screenshots

The `screenshots/` folder has images of the home page, catalogue, product page, cart, login, each checkout step, the order confirmation and the mobile layout.

## Possible improvements

- A real backend for users and orders
- Real payment gateway
- Wishlist
- Product reviews written by users
