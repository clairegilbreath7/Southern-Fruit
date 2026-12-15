/* ------------------------------------------------------------------
   SOUTHERN FRUIT — shop
   ------------------------------------------------------------------
   Prices, button phrases and colors live at the top of this file.
   The bag is saved in the visitor's browser, so it follows them from
   page to page. Checkout isn't connected to a payment service yet:
   see CHECKOUT_URL below.
------------------------------------------------------------------- */

const PRICES = {
  zine: 12,          // one zine
  zineBundle: 40,    // all four zines
  button: 3,         // one button
  colorSet: 20,      // all 9 phrases in one color
  everyButton: 100,  // all 72 buttons
};

// ONE OF A KIND FINDS — each piece is a single item.
// Photos live in assets/finds/. `img` is the main photo; `inside` (optional)
// shows when you hover or tap, e.g. a stashbox opened up.
// Add a price by replacing null with a number (e.g. price: 45).
// Until a piece has a price, it shows "Price coming soon" and can't be added to the bag.
const FINDS = [
  { id: "holy-bible-stashbox", name: "Holy Bible Stashbox",         price: 50, img: "assets/finds/holy-bible-cover.jpg", inside: "assets/finds/holy-bible-open.png" },
  { id: "stained-glass-boot",  name: "Stained Glass Cowboy Boot",   price: 80, img: "assets/finds/stained-glass-boot.png", inside: "assets/finds/stained-glass-boot-hanging.png" },
  { id: "queer-doily",         name: "Embroidered Queer Doily",     price: 20, img: "assets/finds/queer-doily.png" },
  { id: "southern-elegance",   name: "Southern Elegance Stashbox",  price: 40, img: "assets/finds/southern-elegance-cover.jpg", inside: "assets/finds/southern-elegance-open.png" },
  { id: "southern-desserts",   name: "Southern Desserts Stashbox",  price: 40, img: "assets/finds/southern-desserts-cover.jpg", inside: "assets/finds/southern-desserts-open.png" },
];
// Picture for the "One of a Kind Finds" tile on the main Shop page (a stashbox).
const FINDS_TILE_IMG = "assets/finds/southern-desserts-open.png";

// When you pick a payment service, put its checkout link here.
// Leave it empty and the Checkout button says payments are coming soon.
const CHECKOUT_URL = "";

const BUTTON_COLORS = [
  { id: "pink",   name: "Pink",   hex: "#E66996" },
  { id: "blue",   name: "Blue",   hex: "#5DA6D0" },
  { id: "green",  name: "Green",  hex: "#68B756" },
  { id: "white",  name: "White",  hex: "#EAE7E0" },
  { id: "red",    name: "Red",    hex: "#C0201A" },
  { id: "yellow", name: "Yellow", hex: "#E8BD2A" },
  { id: "purple", name: "Purple", hex: "#9366BE" },
  { id: "orange", name: "Orange", hex: "#EC8128" },
];

const PHRASES = [
  { id: "howdy-gay",             name: "Howdy Gay!" },
  { id: "queer-or-and-southern", name: "Queer or/and Southern" },
  { id: "fruity",                name: "Fruity!" },
  { id: "queer-elder",           name: "Queer Elder, you're welcome!" },
  { id: "juicy",                 name: "Juicy!" },
  { id: "bless-your-heart",      name: "Bless Your Fruity Lil' Heart!" },
  { id: "big",                   name: "Big!" },
  { id: "sweet-as-a-peach",      name: "Sweet as a Peach!" },
  { id: "drag-queen",            name: "Drag (Prom) Queen" },
];

(function () {
  const money = (n) => "$" + n.toFixed(n % 1 ? 2 : 0);
  const btnImg = (p, c) => `assets/buttons/${p}-${c}.jpg`;
  const color = (id) => BUTTON_COLORS.find((c) => c.id === id);
  const phrase = (id) => PHRASES.find((p) => p.id === id);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  /* ---------------- the bag ---------------- */
  let items = [];
  try { items = JSON.parse(localStorage.getItem("sf-bag") || "[]"); } catch (e) { items = []; }
  if (!Array.isArray(items)) items = [];

  function save() {
    try { localStorage.setItem("sf-bag", JSON.stringify(items)); } catch (e) {}
    renderBag();
    document.dispatchEvent(new Event("sf-bag-change"));
  }

  function add(item) {
    const found = items.find((i) => i.id === item.id);
    if (found && item.unique) { openBag(); return; }   // one of a kind: only one
    if (found) found.qty += 1;
    else items.push({ ...item, qty: 1 });
    save();
    openBag();
  }

  // top-right: Shop link + Bag button, on every page
  const bar = el("div", "bag-bar");
  const shopLink = el("a", "shop-link", "Shop");
  shopLink.href = "shop.html";
  const bagBtn = el("button", "bag-btn");
  bagBtn.type = "button";
  bagBtn.append("Bag ");
  const count = el("span", "bag-count", "0");
  bagBtn.appendChild(count);
  bar.append(shopLink, bagBtn);
  document.body.appendChild(bar);

  // the drawer
  const shade = el("div", "bag-shade");
  const drawer = el("aside", "bag");
  drawer.setAttribute("aria-label", "Your bag");
  drawer.innerHTML = `
    <div class="bag-head"><h2>Your bag</h2><button class="bag-close" type="button" aria-label="Close bag">×</button></div>
    <ul class="bag-list"></ul>
    <p class="bag-empty">Your bag is empty. Go <a href="shop.html">pick some fruit</a>.</p>
    <div class="bag-foot">
      <div class="bag-total"><span>Subtotal</span><span class="bag-sum">$0</span></div>
      <button class="checkout" type="button">Checkout</button>
      <p class="checkout-note" hidden>Online checkout is coming soon. Payments aren't connected yet.</p>
    </div>`;
  document.body.append(shade, drawer);

  const list = drawer.querySelector(".bag-list");
  const empty = drawer.querySelector(".bag-empty");
  const foot = drawer.querySelector(".bag-foot");
  const sum = drawer.querySelector(".bag-sum");
  const note = drawer.querySelector(".checkout-note");

  function openBag() { document.body.classList.add("bag-open"); drawer.querySelector(".bag-close").focus(); }
  function closeBag() { document.body.classList.remove("bag-open"); note.hidden = true; }
  bagBtn.addEventListener("click", openBag);
  shade.addEventListener("click", closeBag);
  drawer.querySelector(".bag-close").addEventListener("click", closeBag);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeBag(); });

  drawer.querySelector(".checkout").addEventListener("click", () => {
    if (CHECKOUT_URL) window.location.href = CHECKOUT_URL;
    else note.hidden = false;
  });

  function renderBag() {
    const n = items.reduce((a, i) => a + i.qty, 0);
    count.textContent = n;
    bagBtn.classList.toggle("has-items", n > 0);
    list.innerHTML = "";
    items.forEach((it) => {
      const li = el("li", "bag-item");
      const img = el("img");
      img.src = it.img; img.alt = "";
      if (it.round) img.classList.add("round");
      const info = el("div", "bag-info");
      info.append(el("strong", "", it.name));
      if (it.detail) info.append(el("span", "bag-detail", it.detail));
      const qty = el("div", "qty");
      const minus = el("button", "", "−"); minus.type = "button"; minus.setAttribute("aria-label", "One fewer");
      const plus = el("button", "", "+"); plus.type = "button"; plus.setAttribute("aria-label", "One more");
      if (it.unique) { plus.disabled = true; plus.title = "One of a kind"; }
      qty.append(minus, el("span", "", String(it.qty)), plus);
      minus.onclick = () => { it.qty -= 1; if (it.qty < 1) items = items.filter((x) => x !== it); save(); };
      plus.onclick = () => { if (!it.unique) { it.qty += 1; save(); } };
      info.append(qty);
      li.append(img, info, el("span", "bag-price", money(it.price * it.qty)));
      list.appendChild(li);
    });
    empty.hidden = items.length > 0;
    foot.hidden = items.length === 0;
    sum.textContent = money(items.reduce((a, i) => a + i.price * i.qty, 0));
  }
  renderBag();

  /* ---------------- shop pages ---------------- */
  const page = document.body.dataset.shop;

  // a little "added" flash on the button that was pressed
  function added(btn) {
    btn.classList.add("did");
    const old = btn.textContent;
    btn.textContent = "Added ✓";
    setTimeout(() => { btn.classList.remove("did"); btn.textContent = old; }, 1100);
  }

  /* ----- BUTTONS ----- */
  if (page === "buttons") {
    let p = 0;                      // phrase index
    let c = 0;                      // color index
    const hero = document.querySelector(".hero-img");
    const name = document.querySelector(".product-name");
    const colorName = document.querySelector(".product-color");
    const swatches = document.querySelector(".swatches");
    const grid = document.querySelector(".button-grid");
    const setName = document.querySelector(".set-color");
    const setImgs = document.querySelector(".set-preview");

    BUTTON_COLORS.forEach((col, i) => {
      const s = el("button", "swatch");
      s.type = "button";
      s.style.background = col.hex;
      s.setAttribute("aria-label", col.name);
      s.title = col.name;
      s.onclick = () => { c = i; draw(); };
      swatches.appendChild(s);
    });

    // every phrase in every color, click one to show it big
    PHRASES.forEach((ph, pi) => BUTTON_COLORS.forEach((col, ci) => {
      const b = el("button", "grid-btn");
      b.type = "button";
      b.setAttribute("aria-label", `${ph.name}, ${col.name}`);
      const img = el("img"); img.src = btnImg(ph.id, col.id); img.alt = ""; img.loading = "lazy";
      b.appendChild(img);
      b.onclick = () => { p = pi; c = ci; draw(); window.scrollTo({ top: 0, behavior: "smooth" }); };
      grid.appendChild(b);
    }));

    function draw(dir) {
      const ph = PHRASES[p], col = BUTTON_COLORS[c];
      hero.src = btnImg(ph.id, col.id);
      hero.alt = `${ph.name} button in ${col.name.toLowerCase()}`;
      if (dir) { hero.classList.remove("spin-next", "spin-prev"); void hero.offsetWidth; hero.classList.add(dir > 0 ? "spin-next" : "spin-prev"); }
      name.textContent = ph.name;
      colorName.textContent = col.name;
      document.documentElement.style.setProperty("--vol", col.id === "white" ? "#9a958a" : col.hex);
      [...swatches.children].forEach((s, i) => s.setAttribute("aria-pressed", i === c));
      [...grid.children].forEach((g, i) => g.classList.toggle("on", i === p * BUTTON_COLORS.length + c));
      setName.textContent = col.name.toLowerCase();
      setImgs.innerHTML = "";
      PHRASES.forEach((x) => { const i = el("img"); i.src = btnImg(x.id, col.id); i.alt = ""; setImgs.appendChild(i); });
      // preload neighbours
      [PHRASES[(p + 1) % PHRASES.length], PHRASES[(p + PHRASES.length - 1) % PHRASES.length]]
        .forEach((x) => { new Image().src = btnImg(x.id, col.id); });
    }

    document.querySelector(".prev").onclick = () => { p = (p + PHRASES.length - 1) % PHRASES.length; draw(-1); };
    document.querySelector(".next").onclick = () => { p = (p + 1) % PHRASES.length; draw(1); };
    document.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("bag-open")) return;
      if (e.key === "ArrowRight") document.querySelector(".next").click();
      if (e.key === "ArrowLeft") document.querySelector(".prev").click();
    });

    document.querySelector(".add-one").onclick = (e) => {
      const ph = PHRASES[p], col = BUTTON_COLORS[c];
      add({ id: `btn-${ph.id}-${col.id}`, name: ph.name, detail: `${col.name} button`, price: PRICES.button, img: btnImg(ph.id, col.id), round: true });
      added(e.currentTarget);
    };
    document.querySelector(".add-set").onclick = (e) => {
      const col = BUTTON_COLORS[c];
      add({ id: `set-${col.id}`, name: `${col.name} color set`, detail: "All 9 phrases", price: PRICES.colorSet, img: btnImg("howdy-gay", col.id), round: true });
      added(e.currentTarget);
    };
    document.querySelector(".add-all").onclick = (e) => {
      add({ id: "every-button", name: "Every button", detail: "All 72: 9 phrases × 8 colors", price: PRICES.everyButton, img: btnImg("queer-or-and-southern", "orange"), round: true });
      added(e.currentTarget);
    };

    // start on the design/color in the link, if any (e.g. shop-buttons.html#juicy-blue)
    const want = location.hash.slice(1);
    PHRASES.forEach((ph, pi) => BUTTON_COLORS.forEach((col, ci) => { if (want === `${ph.id}-${col.id}`) { p = pi; c = ci; } }));
    draw();
  }

  /* ----- ZINES ----- */
  if (page === "zines") {
    let v = 0;
    const name = document.querySelector(".product-name");
    const sub = document.querySelector(".product-sub");
    const read = document.querySelector(".read-link");
    const thumbs = document.querySelector(".zine-thumbs");
    const cover = (vol) => `assets/shop/cover-vol${vol.id}.jpg`;
    const want = Number(location.hash.replace("#vol-", ""));
    if (want >= 1 && want <= VOLUMES.length) v = want - 1;
    // click-through flipbook of the chosen zine (pages: arrows, keys, swipe)
    const book = window.SFFlipbook(document.querySelector(".shop-viewer"), VOLUMES[v]);

    VOLUMES.forEach((vol, i) => {
      const b = el("button", "thumb");
      b.type = "button";
      b.setAttribute("aria-label", vol.name);
      const img = el("img"); img.src = cover(vol); img.alt = "";
      b.appendChild(img);
      b.onclick = () => { if (i !== v) { v = i; book.setVolume(VOLUMES[v]); draw(); history.replaceState(null, "", `#vol-${vol.id}`); } };
      thumbs.appendChild(b);
    });

    function draw() {
      const vol = VOLUMES[v];
      name.textContent = vol.name;
      sub.textContent = vol.subtitle;
      read.href = `volume-${vol.id}.html`;
      document.documentElement.style.setProperty("--vol", vol.color);
      [...thumbs.children].forEach((t, i) => t.classList.toggle("on", i === v));
    }

    document.querySelector(".add-one").onclick = (e) => {
      const vol = VOLUMES[v];
      add({ id: `zine-${vol.id}`, name: `Southern Fruit, ${vol.name}`, detail: vol.subtitle, price: PRICES.zine, img: cover(vol) });
      added(e.currentTarget);
    };
    document.querySelector(".add-bundle").onclick = (e) => {
      add({ id: "zine-bundle", name: "All four zines", detail: "Volumes One to Four", price: PRICES.zineBundle, img: cover(VOLUMES[0]) });
      added(e.currentTarget);
    };

    draw();
  }


  /* ----- ONE OF A KIND FINDS ----- */
  // tile on the main Shop page
  const tile = document.querySelector(".tile-finds");
  if (tile && FINDS_TILE_IMG) {
    const img = el("img", "tile-find-img"); img.src = FINDS_TILE_IMG; img.alt = "";
    tile.replaceWith(img);
  }

  if (page === "finds") {
    const wrap = document.querySelector(".finds-grid");
    FINDS.forEach((f) => {
      const card = el("article", "find");
      const pic = el("a", "find-pic");
      pic.href = `shop-find.html#${f.id}`;
      if (f.img) {
        const i = el("img"); i.src = f.img; i.alt = f.name; pic.appendChild(i);
        if (f.inside) {
          const o = el("img", "inside"); o.src = f.inside; o.alt = `${f.name}, opened`; o.loading = "lazy";
          pic.appendChild(o);
          pic.classList.add("has-inside");
        }
      }
      else { pic.classList.add("no-photo"); pic.append(el("span", "", "Photo coming soon")); }
      const name = el("h2", "find-name");
      const nameLink = el("a", "", f.name); nameLink.href = `shop-find.html#${f.id}`;
      name.appendChild(nameLink);
      const tag = el("p", "find-meta");
      tag.append(el("span", "find-badge", "One of a kind"));
      tag.append(" · " + (f.price == null ? "Price coming soon" : money(f.price)));
      const btn = el("button", "buy", "Add to bag");
      btn.type = "button";
      const inBag = () => items.some((i) => i.id === `find-${f.id}`);
      const sync = () => {
        if (f.price == null) { btn.disabled = true; btn.textContent = "Coming soon"; }
        else if (inBag()) { btn.disabled = true; btn.textContent = "In your bag"; }
        else { btn.disabled = false; btn.textContent = "Add to bag"; }
      };
      btn.onclick = () => {
        if (f.price == null || inBag()) return;
        add({ id: `find-${f.id}`, name: f.name, detail: "One of a kind", price: f.price, img: f.img || "assets/icons/peach.png", unique: true });
        sync();
      };
      document.addEventListener("sf-bag-change", sync);
      sync();
      card.append(pic, name, tag, btn);
      wrap.appendChild(card);
    });
  }


  if (page === "find") {
    let k = Math.max(0, FINDS.findIndex((f) => f.id === location.hash.slice(1)));
    let showInside = false;
    const hero = document.querySelector(".hero-img");
    const name = document.querySelector(".product-name");
    const meta = document.querySelector(".product-meta");
    const addBtn = document.querySelector(".add-one");
    const box = document.querySelector(".find-box");
    const insideImg = document.querySelector(".hero-inside");
    const thumbs = document.querySelector(".find-thumbs");

    FINDS.forEach((f, i) => {
      const b = el("button", "thumb find-thumb"); b.type = "button"; b.setAttribute("aria-label", f.name);
      const img = el("img"); img.src = f.img; img.alt = ""; b.appendChild(img);
      b.onclick = () => { const d = i > k ? 1 : -1; k = i; showInside = false; draw(d); };
      thumbs.appendChild(b);
    });

    const inBag = (f) => items.some((i) => i.id === `find-${f.id}`);
    function syncBtn() {
      const f = FINDS[k];
      if (f.price == null) { addBtn.disabled = true; addBtn.textContent = "Coming soon"; }
      else if (inBag(f)) { addBtn.disabled = true; addBtn.textContent = "In your bag"; }
      else { addBtn.disabled = false; addBtn.textContent = "Add to bag"; }
    }
    function draw(dir) {
      const f = FINDS[k];
      hero.src = f.img;
      hero.alt = f.name;
      // stashboxes: hover (or tap on a phone) to see inside
      box.classList.toggle("has-inside", !!f.inside);
      box.classList.remove("open");
      insideImg.hidden = !f.inside;
      if (f.inside) { insideImg.src = f.inside; insideImg.alt = `${f.name}, opened`; }
      if (dir) { hero.classList.remove("slide-next", "slide-prev"); void hero.offsetWidth; hero.classList.add(dir > 0 ? "slide-next" : "slide-prev"); }
      name.textContent = f.name;
      meta.textContent = "One of a kind · " + (f.price == null ? "Price coming soon" : money(f.price));
      document.title = `${f.name} — Southern Fruit`;
      if (location.hash.slice(1) !== f.id) history.replaceState(null, "", `#${f.id}`);
      [...thumbs.children].forEach((t, i) => t.classList.toggle("on", i === k));
      syncBtn();
    }
    box.addEventListener("click", () => { if (FINDS[k].inside) box.classList.toggle("open"); });
    document.querySelector(".prev").onclick = () => { k = (k + FINDS.length - 1) % FINDS.length; showInside = false; draw(-1); };
    document.querySelector(".next").onclick = () => { k = (k + 1) % FINDS.length; showInside = false; draw(1); };
    document.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("bag-open")) return;
      if (e.key === "ArrowRight") document.querySelector(".next").click();
      if (e.key === "ArrowLeft") document.querySelector(".prev").click();
    });
    addBtn.onclick = () => {
      const f = FINDS[k];
      if (f.price == null || inBag(f)) return;
      add({ id: `find-${f.id}`, name: f.name, detail: "One of a kind", price: f.price, img: f.img, unique: true });
      syncBtn();
    };
    document.addEventListener("sf-bag-change", syncBtn);
    window.addEventListener("hashchange", () => {
      const i = FINDS.findIndex((f) => f.id === location.hash.slice(1));
      if (i >= 0 && i !== k) { k = i; showInside = false; draw(0); }
    });
    draw(0);
  }

  // prices written into the page
  document.querySelectorAll("[data-price]").forEach((n) => { n.textContent = money(PRICES[n.dataset.price]); });
})();
