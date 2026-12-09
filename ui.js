// ui.js - turns data into DOM. Text is always set with textContent, never innerHTML,
// so data from the API can never inject markup.
const money = (value) => `$${Number(value).toFixed(2)}`;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderSkeletons(list, count = 8) {
  list.replaceChildren();
  list.setAttribute("aria-busy", "true");
  for (let i = 0; i < count; i += 1) {
    const li = el("li", "card skeleton");
    li.append(el("div", "sk-img"), el("div", "sk-line"), el("div", "sk-line short"));
    li.setAttribute("aria-hidden", "true");
    list.append(li);
  }
}

export function renderProducts(list, products, onAdd) {
  list.replaceChildren();
  list.setAttribute("aria-busy", "false");

  products.forEach((product) => {
    const li = el("li", "card");

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = "";
    img.loading = "lazy";

    const title = el("h2", "card-title", product.title);
    const category = el("p", "card-category", product.category);
    const rating = el("p", "card-rating", `Rating ${product.rating?.rate ?? "n/a"} (${product.rating?.count ?? 0})`);
    const price = el("p", "card-price", money(product.price));

    const button = el("button", "btn", "Add to cart");
    button.type = "button";
    button.setAttribute("aria-label", `Add ${product.title} to cart`);
    button.addEventListener("click", () => onAdd(product));

    li.append(img, title, category, rating, price, button);
    list.append(li);
  });
}

export function renderTabs(container, categories, active, onSelect) {
  container.replaceChildren();
  ["all", ...categories].forEach((name) => {
    const button = el("button", "tab", name === "all" ? "All" : name);
    button.type = "button";
    button.setAttribute("aria-pressed", String(name === active));
    button.addEventListener("click", () => onSelect(name));
    container.append(button);
  });
}

export function renderStatus(node, shown, total) {
  node.textContent = shown === 0 ? "No products match your search." : `Showing ${shown} of ${total} products`;
}

export function showError(banner, messageNode, message) {
  messageNode.textContent = message;
  banner.hidden = false;
}

export function hideError(banner) {
  banner.hidden = true;
}

export function renderCart(listNode, totalNode, countNode, cart, total, count, onRemove) {
  listNode.replaceChildren();
  if (cart.length === 0) {
    listNode.append(el("li", "cart-empty", "Your cart is empty."));
  }
  cart.forEach((item) => {
    const li = el("li", "cart-row");
    li.append(el("span", "cart-name", `${item.title} x ${item.qty}`), el("span", "", money(item.price * item.qty)));
    const remove = el("button", "btn btn-secondary", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${item.title} from cart`);
    remove.addEventListener("click", () => onRemove(item.id));
    li.append(remove);
    listNode.append(li);
  });
  totalNode.textContent = money(total);
  countNode.textContent = String(count);
}
