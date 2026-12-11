// Apex Pipes — simple catalogue logic: render products, search/filter, detail popup, enquiry form.
import { PRODUCTS as SEED_PRODUCTS, CATEGORIES as SEED_CATEGORIES, COMPANY } from "./data.js";

// Persistent catalogue state (admin edits save here; first visit seeds from data.js)
function loadList(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
  } catch { /* fall through to seed */ }
  return JSON.parse(JSON.stringify(seed));
}
function saveList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* demo continues in-memory */ }
}
let PRODUCTS = loadList("apex-products", SEED_PRODUCTS);
let CATEGORIES = loadList("apex-categories", SEED_CATEGORIES);

// Supabase sync (optional — only when js/config.js is filled; see supabase/schema.sql)
let sbModulePromise = null;
let sbSaveTimer = null;
function loadSb() {
  const cfg = window.APP_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return Promise.resolve(null);
  sbModulePromise ??= import("./supabase.js");
  return sbModulePromise;
}
function scheduleSbSave() {
  if (!window.APP_CONFIG?.supabaseUrl) return;
  clearTimeout(sbSaveTimer);
  sbSaveTimer = setTimeout(async () => {
    const sbm = await loadSb().catch(() => null);
    sbm?.sbSaveCatalog(PRODUCTS, CATEGORIES);
  }, 700);
}

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const FALLBACK = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#0f3a5c"/><circle cx="400" cy="280" r="70" fill="none" stroke="#e86a1e" stroke-width="10"/><text x="400" y="440" font-family="Arial" font-size="30" fill="#ffffff" text-anchor="middle">Apex Pipes</text></svg>`
);

let activeCat = "All";
let query = "";
let currentProduct = null;

// ---------- company info ----------
$("#cAddress").textContent = COMPANY.address;
$("#fAddress").textContent = COMPANY.address;
$("#cPhone").textContent = COMPANY.phone;
$("#fPhone").textContent = COMPANY.phone;
$("#cEmail").textContent = COMPANY.email;
$("#fEmail").textContent = COMPANY.email;
$("#cHours").textContent = COMPANY.hours;
$("#copyText").textContent = `© ${new Date().getFullYear()} ${COMPANY.fullName}. All rights reserved.`;

// ---------- categories ----------
function renderCats() {
  $("#catGrid").innerHTML = CATEGORIES.map((name) => {
    const n = PRODUCTS.filter((p) => p.category === name).length;
    return `
    <button type="button" class="cat-card" data-cat="${esc(name)}">
      <h3>${esc(name)}</h3>
      <p>${n} product${n === 1 ? "" : "s"} — tap to view</p>
    </button>`;
  }).join("");
  $$("#catGrid [data-cat]").forEach((b) => b.addEventListener("click", () => {
    activeCat = b.dataset.cat;
    renderProducts();
    $("#products").scrollIntoView({ behavior: "smooth" });
  }));
}

// ---------- products ----------
function filtered() {
  const q = query.trim().toLowerCase();
  return PRODUCTS.filter((p) =>
    (activeCat === "All" || p.category === activeCat) &&
    (!q || `${p.name} ${p.category} ${p.size}`.toLowerCase().includes(q)));
}

function renderPills() {
  $("#catPills").innerHTML = ["All", ...CATEGORIES].map((name) => {
    const n = name === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === name).length;
    return `<button type="button" class="pill ${activeCat === name ? "active" : ""}" data-pill="${esc(name)}" aria-pressed="${activeCat === name}">${esc(name)} (${n})</button>`;
  }).join("");
  $$("#catPills [data-pill]").forEach((b) => b.addEventListener("click", () => {
    activeCat = b.dataset.pill;
    renderProducts();
  }));
}

function renderProducts() {
  renderPills();
  const list = filtered();
  const grid = $("#productGrid");
  $("#resultCount").textContent = list.length
    ? `Showing ${list.length} of ${PRODUCTS.length} products${activeCat !== "All" ? " in " + activeCat : ""}`
    : "";
  $("#emptyState").hidden = list.length > 0;
  grid.innerHTML = list.map((p) => `
    <article class="product-card">
      <img src="${esc(p.image || FALLBACK)}" alt="${esc(p.name)}" width="800" height="600" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK}'">
      <div class="product-body">
        <p class="product-cat">${esc(p.category)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="product-size">${esc(p.size)}</p>
        <div class="product-btns">
          <button class="btn btn-outline btn-sm" type="button" data-details="${esc(p.id)}">Details</button>
          <button class="btn btn-accent btn-sm" type="button" data-enquire="${esc(p.id)}">Enquire</button>
        </div>
      </div>
    </article>`).join("");
  $$("[data-details]", grid).forEach((b) => b.addEventListener("click", () => openDetail(b.dataset.details)));
  $$("[data-enquire]", grid).forEach((b) => b.addEventListener("click", () => startEnquiry(b.dataset.enquire)));
}

$("#searchInput").addEventListener("input", (e) => { query = e.target.value; renderProducts(); });
$("#clearBtn").addEventListener("click", () => {
  query = ""; activeCat = "All"; $("#searchInput").value = ""; renderProducts();
});


// ---------- product detail popup ----------
const modal = $("#detailModal");
function openDetail(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  currentProduct = p;
  $("#dCat").textContent = p.category;
  $("#dName").textContent = p.name;
  $("#dSize").textContent = p.size;
  $("#dDesc").textContent = p.description;
  const img = $("#dImg");
  img.src = p.image || FALLBACK;
  img.alt = p.name;
  img.onerror = () => { img.onerror = null; img.src = FALLBACK; };
  $("#dSpecs").innerHTML = Object.entries(p.specs || {})
    .map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $("#dClose").focus();
}
function closeDetail() {
  modal.hidden = true;
  document.body.style.overflow = "";
}
$("#dClose").addEventListener("click", closeDetail);
$("#dClose2").addEventListener("click", closeDetail);
modal.addEventListener("click", (e) => { if (e.target === modal) closeDetail(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeDetail(); });
$("#dEnquire").addEventListener("click", () => {
  closeDetail();
  if (currentProduct) startEnquiry(currentProduct.id);
});

// ---------- enquiry ----------
const productSelect = $("#inProduct");
function fillProductSelect() {
  const current = productSelect.value;
  productSelect.innerHTML = `<option value="">Select a product…</option>` +
    PRODUCTS.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.size)}</option>`).join("") +
    `<option value="other">Other / not listed</option>`;
  if (current && PRODUCTS.some((p) => p.id === current)) productSelect.value = current;
}
fillProductSelect();

function startEnquiry(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (p) {
    productSelect.value = p.id;
    const msg = $("#inMessage");
    if (!msg.value.trim()) msg.value = `I need a quote for ${p.name} (${p.size}).`;
  }
  $("#contact").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $("#inName").focus({ preventScroll: true }), 450);
}

const phoneOk = (v) => /^[+\d][\d\s-]{7,}$/.test(v.trim());
function markInvalid(input, bad) {
  input.closest(".field")?.classList.toggle("invalid", !!bad);
  input.setAttribute("aria-invalid", String(!!bad));
  return !bad;
}
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
}

$("#enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameEl = $("#inName"), phoneEl = $("#inPhone"), prodEl = $("#inProduct"), msgEl = $("#inMessage");
  const checks = [
    [nameEl, !nameEl.value.trim()],
    [phoneEl, !phoneOk(phoneEl.value)],
    [prodEl, !prodEl.value],
    [msgEl, msgEl.value.trim().length < 4]
  ];
  let firstBad = null, ok = true;
  for (const [el, bad] of checks) {
    if (!markInvalid(el, bad)) { ok = false; if (!firstBad) firstBad = el; }
  }
  if (!ok) { toast("Please fill the highlighted fields."); firstBad?.focus(); return; }

  const prod = PRODUCTS.find((p) => p.id === prodEl.value);
  const enquiry = {
    id: "ENQ-" + Date.now().toString(36).toUpperCase(),
    name: nameEl.value.trim(),
    phone: phoneEl.value.trim(),
    product: prod ? prod.name : "Other / not listed",
    message: msgEl.value.trim(),
    date: new Date().toISOString().slice(0, 10)
  };
  try {
    const saved = JSON.parse(localStorage.getItem("apex-enquiries") || "[]");
    saved.unshift(enquiry);
    localStorage.setItem("apex-enquiries", JSON.stringify(saved));
  } catch { /* demo continues without storage */ }
  loadSb().then((sbm) => sbm?.sbInsertEnquiry(enquiry)).catch(() => {});

  $("#successText").textContent = `Reference ${enquiry.id}. We will call you back shortly.`;
  $("#formSuccess").hidden = false;
  toast("Enquiry sent — thank you!");
  e.target.reset();
});

// ---------- misc ----------
$("#menuBtn").addEventListener("click", () => {
  const nav = $("#mainNav");
  const open = nav.classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", String(open));
});
$$("#mainNav a").forEach((a) => a.addEventListener("click", () => {
  $("#mainNav").classList.remove("open");
  $("#menuBtn").setAttribute("aria-expanded", "false");
}));
$("#privacyLink").addEventListener("click", (e) => {
  e.preventDefault();
  $("#privacy").hidden = !$("#privacy").hidden;
});

function refreshPublic() {
  renderCats();
  renderProducts();
  fillProductSelect();
}
renderCats();
renderProducts();

// Pull the shared catalogue from Supabase when configured (falls back to local silently)
loadSb().then(async (sbm) => {
  if (!sbm) return;
  const remote = await sbm.sbLoadCatalog();
  if (remote && remote.products && remote.products.length) {
    PRODUCTS = remote.products;
    if (remote.categories && remote.categories.length) CATEGORIES = remote.categories;
    saveList("apex-products", PRODUCTS);
    saveList("apex-categories", CATEGORIES);
    refreshPublic();
  }
}).catch(() => {});

// ---------- admin (lazy) ----------
import("./admin.js").then((m) => {
  m.initAdmin({
    getProducts: () => PRODUCTS,
    setProducts: (list) => { PRODUCTS = list; saveList("apex-products", PRODUCTS); scheduleSbSave(); },
    getCategories: () => CATEGORIES,
    setCategories: (list) => { CATEGORIES = list; saveList("apex-categories", CATEGORIES); scheduleSbSave(); },
    onChange: refreshPublic
  });
}).catch((e) => console.error("Admin failed to load:", e));
