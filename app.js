let cart = {}; // { id: {name, price, qty} }

const fmt = (n) => `$${n.toFixed(2)}`;

async function loadMenu() {
  const res = await fetch("./menu.json");
  const items = await res.json();

  const menuDiv = document.getElementById("menu");
  menuDiv.innerHTML = items.map(item => `
    <div class="item">
      <div>
        <strong>${item.name}</strong>
        <div class="muted">${fmt(item.price)}</div>
      </div>
      <button data-id="${item.id}" data-name="${item.name}" data-price="${item.price}">
        Add
      </button>
    </div>
  `).join("");

  menuDiv.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;

    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const price = Number(btn.dataset.price);

    cart[id] = cart[id] || { name, price, qty: 0 };
    cart[id].qty += 1;

    renderCart();
  });

  renderCart();
}

function renderCart() {
  const cartDiv = document.getElementById("cart");
  const totalSpan = document.getElementById("total");
  const itemsField = document.getElementById("order_items");
  const totalField = document.getElementById("order_total");

  const entries = Object.entries(cart);

  if (entries.length === 0) {
    cartDiv.innerHTML = `<p class="muted">No items yet.</p>`;
    totalSpan.textContent = fmt(0);
    itemsField.value = "";
    totalField.value = "0";
    return;
  }

  let total = 0;

  cartDiv.innerHTML = entries.map(([id, it]) => {
    const line = it.price * it.qty;
    total += line;

    return `
      <div class="row between">
        <div>
          <strong>${it.name}</strong>
          <div class="muted">${it.qty} × ${fmt(it.price)}</div>
        </div>
        <div class="row gap">
          <button type="button" data-dec="${id}">-</button>
          <button type="button" data-inc="${id}">+</button>
          <span>${fmt(line)}</span>
        </div>
      </div>
    `;
  }).join("");

  totalSpan.textContent = fmt(total);

  // Hidden fields sent to Netlify
  const orderLines = entries.map(([id, it]) => `${it.qty}x ${it.name} (${fmt(it.price)})`).join(" | ");
  itemsField.value = orderLines;
  totalField.value = total.toFixed(2);

  // qty controls
  cartDiv.onclick = (e) => {
    const dec = e.target.closest("[data-dec]");
    const inc = e.target.closest("[data-inc]");
    if (dec) {
      const id = dec.dataset.dec;
      cart[id].qty -= 1;
      if (cart[id].qty <= 0) delete cart[id];
      renderCart();
    }
    if (inc) {
      const id = inc.dataset.inc;
      cart[id].qty += 1;
      renderCart();
    }
  };
}

loadMenu();