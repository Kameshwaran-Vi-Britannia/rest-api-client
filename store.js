// store.js - client-side state kept in localStorage (cart and preferences).
const CART_KEY = "cart";
const PREFS_KEY = "prefs";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback; // storage blocked or data corrupted
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app still works for this session */
  }
}

export function loadCart() {
  const cart = read(CART_KEY, []);
  return Array.isArray(cart) ? cart : [];
}

export function saveCart(cart) {
  write(CART_KEY, cart);
}

export function addToCart(cart, product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    return cart.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
  }
  return [...cart, { id: product.id, title: product.title, price: product.price, qty: 1 }];
}

export function removeFromCart(cart, id) {
  return cart.filter((item) => item.id !== id);
}

export function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function cartCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

export function loadPrefs() {
  return { category: "all", sort: "default", search: "", ...read(PREFS_KEY, {}) };
}

export function savePrefs(prefs) {
  write(PREFS_KEY, prefs);
}
