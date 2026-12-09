// app.js - wires the API, state and UI together.
import { fetchProducts } from "./api.js";
import * as store from "./store.js";
import * as ui from "./ui.js";

const $ = (id) => document.getElementById(id);
const els = {
  list: $("products"), tabs: $("tabs"), search: $("search"), sort: $("sort"),
  status: $("results-status"), banner: $("error-banner"), errorMessage: $("error-message"),
  retry: $("retry-btn"), cartToggle: $("cart-toggle"), cartPanel: $("cart-panel"),
  cartItems: $("cart-items"), cartTotal: $("cart-total"), cartCount: $("cart-count"),
  clearCart: $("clear-cart"),
};

const state = {
  products: [],
  cart: store.loadCart(),
  prefs: store.loadPrefs(),
};

function visibleProducts() {
  const term = state.prefs.search.trim().toLowerCase();
  let items = state.products.filter((p) =>
    (state.prefs.category === "all" || p.category === state.prefs.category) &&
    (term === "" || p.title.toLowerCase().includes(term))
  );

  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
    name: (a, b) => a.title.localeCompare(b.title),
  };
  if (sorters[state.prefs.sort]) items = [...items].sort(sorters[state.prefs.sort]);
  return items;
}

function renderCatalog() {
  const items = visibleProducts();
  ui.renderProducts(els.list, items, addToCart);
  ui.renderStatus(els.status, items.length, state.products.length);
}

function renderTabs() {
  const categories = [...new Set(state.products.map((p) => p.category))];
  ui.renderTabs(els.tabs, categories, state.prefs.category, (name) => {
    state.prefs.category = name;
    store.savePrefs(state.prefs);
    renderTabs();
    renderCatalog();
  });
}

function renderCart() {
  ui.renderCart(
    els.cartItems, els.cartTotal, els.cartCount, state.cart,
    store.cartTotal(state.cart), store.cartCount(state.cart), removeFromCart
  );
}

function updateCart(cart) {
  state.cart = cart;
  store.saveCart(cart);
  renderCart();
}

function addToCart(product) { updateCart(store.addToCart(state.cart, product)); }
function removeFromCart(id) { updateCart(store.removeFromCart(state.cart, id)); }

async function loadProducts() {
  ui.hideError(els.banner);
  ui.renderSkeletons(els.list);
  els.status.textContent = "Loading products...";
  try {
    state.products = await fetchProducts();
    // A saved category might not exist any more.
    const known = new Set(state.products.map((p) => p.category));
    if (state.prefs.category !== "all" && !known.has(state.prefs.category)) state.prefs.category = "all";
    renderTabs();
    renderCatalog();
  } catch (error) {
    els.list.replaceChildren();
    els.list.setAttribute("aria-busy", "false");
    els.status.textContent = "";
    ui.showError(els.banner, els.errorMessage, error.message || "Something went wrong.");
  }
}

function debounce(fn, wait) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), wait); };
}

function init() {
  els.search.value = state.prefs.search;
  els.sort.value = state.prefs.sort;

  els.search.addEventListener("input", debounce(() => {
    state.prefs.search = els.search.value;
    store.savePrefs(state.prefs);
    renderCatalog();
  }, 200));

  els.sort.addEventListener("change", () => {
    state.prefs.sort = els.sort.value;
    store.savePrefs(state.prefs);
    renderCatalog();
  });

  els.retry.addEventListener("click", loadProducts);
  els.clearCart.addEventListener("click", () => updateCart([]));
  els.cartToggle.addEventListener("click", () => {
    const open = els.cartPanel.hidden;
    els.cartPanel.hidden = !open;
    els.cartToggle.setAttribute("aria-expanded", String(open));
  });

  renderCart();
  loadProducts();
}

init();
