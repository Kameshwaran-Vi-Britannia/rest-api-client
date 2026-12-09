# Dynamic JavaScript DOM Logic and RESTful API Client

A product explorer that fetches live data from the public
[FakeStoreAPI](https://fakestoreapi.com/products), then filters, sorts and
caches state in the browser. Plain ES6+ modules, no frameworks, no build step.

**Live demo:** https://kameshwaran-vi-britannia.github.io/rest-api-client/
## Files

```
.
├── index.html   page structure
├── style.css    styling, skeleton animation, responsive grid
├── app.js       entry point: wires API, state and UI together
├── api.js       all REST calls (async/await fetch, timeout, error handling)
├── store.js     localStorage state: cart and user preferences
├── ui.js        DOM rendering helpers
└── README.md
```

## Features

| Requirement | How it is done |
|---|---|
| async/await fetch from a public REST API | `fetchProducts()` in `api.js` calls `GET /products` |
| Real-time search filtering | Search box filters titles as you type (200 ms debounce) |
| Category tabs | Tabs are built from the categories in the API data |
| Sorting | Price low/high, top rated, name A to Z |
| No full-page reloads | `app.js` re-renders only the product list, tabs and cart |
| localStorage caching | Cart items and preferences (category, sort, search) survive a refresh |
| Error banners | Network failure, timeout, HTTP error and bad data each show a clear message with a Retry button |
| Loading skeletons | Placeholder cards with a shimmer animation while data loads |

## Design notes

- **Separation of concerns:** `api.js` only fetches, `store.js` only stores, `ui.js` only draws, `app.js` coordinates.
- **Safe rendering:** API text is inserted with `textContent`, never `innerHTML`.
- **Resilient:** a 10 second timeout, safe `localStorage` access (works even if storage is blocked), and a saved category that no longer exists falls back to "All".
- **Accessible:** labelled controls, category buttons with `aria-pressed`, `role="alert"` error banner, `aria-live` result count, visible focus outlines, skip link.

## Run locally

ES modules do not work from `file://`. Use any static server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. On GitHub, turn on **Settings > Pages** and the app runs as is.

## Screenshots

| Products loaded | Filtered and sorted |
|---|---|
| ![Products loaded](docs/screenshots/products.png) | ![Filtered and sorted](docs/screenshots/filtered.png) |

| Cart open | Error banner |
|---|---|
| ![Cart open](docs/screenshots/cart.png) | ![Error banner](docs/screenshots/error.png) |
