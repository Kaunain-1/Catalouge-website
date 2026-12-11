// Apex Pipes — simple admin page (frontend demo).
// Login is a demonstration gate only (not secure): admin@apexpipes.example / apex123
// Products & categories persist in localStorage via app.js state setters.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
const specsToText = (o) => Object.entries(o || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
const textToSpecs = (t) => Object.fromEntries(lines(t).map((l) => {
  const i = l.indexOf(":");
  return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""];
}).filter(([k]) => k));

import { ADMIN } from "./data.js";
const DEMO_EMAIL = ADMIN.email;
const DEMO_PASS = ADMIN.password;
const sbConfigured = () => !!(window.APP_CONFIG?.supabaseUrl && window.APP_CONFIG?.supabaseAnonKey);
const SESSION_KEY = "apex-admin";

let api = null;
let tab = "products";
let editingId = null;      // product id being edited, "__new__" for add, null = list
let editingCat = null;     // category name being edited
let searchQ = "";

// Persistent sign-in: demo flag lives in localStorage (survives browser
// restarts); in Supabase mode the SDK's own persisted session is probed too.
// Only an explicit Logout clears it.
const authed = () => { try { return !!localStorage.getItem(SESSION_KEY); } catch { return false; } };
async function ensureAuthed() {
  if (authed()) return true;
  if (sbConfigured()) {
    try {
      const sbm = await import("./supabase.js");
      const session = await sbm.sbSession();
      if (session) {
        try { localStorage.setItem(SESSION_KEY, "sb"); } catch { /* noop */ }
        return true;
      }
    } catch { /* fall through to login */ }
  }
  return false;
}
const root = () => $("#adminRoot");

function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

export function initAdmin(apiArg) {
  api = apiArg;
  $("#adminBtn")?.addEventListener("click", () => {
    if (location.hash !== "#/admin") location.hash = "#/admin";
    else openAdmin();
  });
  window.addEventListener("hashchange", () => {
    if ((location.hash || "").startsWith("#/admin")) openAdmin();
    else if (root() && !root().hidden) closeAdmin(true);
  });
  if ((location.hash || "").startsWith("#/admin")) openAdmin();
}

async function openAdmin() {
  const r = root();
  if (!r) return;
  r.hidden = false;
  document.body.style.overflow = "hidden";
  await ensureAuthed();
  render();
}

function closeAdmin(fromHash = false) {
  const r = root();
  if (r) { r.hidden = true; r.innerHTML = ""; }
  document.body.style.overflow = "";
  editingId = null; editingCat = null;
  if (!fromHash && location.hash.startsWith("#/admin")) history.replaceState(null, "", "#/");
  api?.onChange?.();
}

function render() {
  if (!authed()) return renderLogin();
  const r = root();
  r.innerHTML = `
    <div class="admin-view">
      <div class="admin-top">
        <strong>Apex Pipes — Admin</strong>
        <span>
          <button class="btn btn-outline btn-sm admin-top-btn" type="button" id="admBack">← Back to Website</button>
          <button class="btn btn-accent btn-sm" type="button" id="admLogout">Logout</button>
        </span>
      </div>
      <div class="admin-tabs" role="tablist" aria-label="Admin sections">
        ${[["products", "Products"], ["categories", "Categories"], ["enquiries", "Enquiries"]].map(([id, label]) =>
          `<button type="button" role="tab" aria-selected="${tab === id}" class="pill ${tab === id ? "active" : ""}" data-tab="${id}">${label}</button>`).join("")}
      </div>
      <div class="admin-content" id="adminContent"></div>
      <div class="admin-foot">
        <button class="btn btn-outline btn-sm" type="button" id="admReset">Reset demo data</button>
        <span>Demo admin — changes save in this browser only.</span>
      </div>
    </div>`;
  $("#admBack").addEventListener("click", () => closeAdmin());
  $("#admLogout").addEventListener("click", async () => {
    try { localStorage.removeItem(SESSION_KEY); } catch { /* noop */ }
    if (sbConfigured()) {
      try { const sbm = await import("./supabase.js"); await sbm.sbSignOut(); } catch { /* noop */ }
    }
    closeAdmin();
    toast("Logged out.");
  });
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    tab = b.dataset.tab;
    if (tab !== "products") editingId = null;
    render();
  }));
  $("#admReset").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    if (!btn.dataset.armed) {
      btn.dataset.armed = "1";
      btn.textContent = "Click again to reset all products";
      btn.classList.add("arm-danger");
      setTimeout(() => { btn.dataset.armed = ""; btn.textContent = "Reset demo data"; btn.classList.remove("arm-danger"); }, 3000);
      return;
    }
    try {
      localStorage.removeItem("apex-products");
      localStorage.removeItem("apex-categories");
      localStorage.removeItem("apex-enquiries");
    } catch { /* noop */ }
    location.reload();
  });
  renderPanel();
}

function renderLogin() {
  root().innerHTML = `
    <div class="admin-login-wrap">
      <form class="admin-login-card" id="loginForm" novalidate autocomplete="off">
        <h2>Admin Login</h2>
        <p>Sign in to add or edit products and categories.</p>
        <div class="field">
          <label for="admEmail">Email</label>
          <input id="admEmail" name="email" type="email" autocomplete="off" spellcheck="false" placeholder="${DEMO_EMAIL}">
        </div>
        <div class="field">
          <label for="admPass">Password</label>
          <input id="admPass" name="password" type="password" autocomplete="off" placeholder="•••••••">
          <p class="field-error" id="loginError">Incorrect email or password. Demo login: ${DEMO_EMAIL} / ${DEMO_PASS}</p>
        </div>
        <button class="btn btn-accent" type="submit" style="width:100%">Login</button>
        <button class="btn btn-ghost btn-sm" type="button" id="loginBack" style="width:100%; margin-top:8px;">← Back to website</button>
      </form>
    </div>`;
  $("#loginBack").addEventListener("click", () => closeAdmin());
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = $("#admEmail").value.trim().toLowerCase();
    const pw = $("#admPass").value;
    const showError = (msg) => {
      const err = $("#loginError");
      if (err) err.textContent = msg;
      $("#admPass").closest(".field")?.classList.add("invalid");
      $("#admPass").setAttribute("aria-invalid", "true");
      $("#admEmail").focus();
    };
    const succeed = (mode) => {
      try { localStorage.setItem(SESSION_KEY, mode); } catch { /* noop */ }
      tab = "products";
      render();
      toast(mode === "sb" ? "Welcome, Admin." : "Demo login — create your Supabase admin user to secure access.");
    };
    if (sbConfigured()) {
      try {
        const sbm = await import("./supabase.js");
        const res = await sbm.sbSignIn(em, pw);
        if (res.ok) return succeed("sb");
        if (em === DEMO_EMAIL && pw === DEMO_PASS) return succeed("demo");
        return showError(res.error || "Unable to sign in.");
      } catch { /* fall through to demo check below */ }
    }
    if (em === DEMO_EMAIL && pw === DEMO_PASS) return succeed("demo");
    showError(`Incorrect email or password. Demo login: ${DEMO_EMAIL} / ${DEMO_PASS}`);
  });
  if (window.matchMedia?.("(pointer: fine)").matches) $("#admEmail")?.focus();
}

function renderPanel() {
  const c = $("#adminContent");
  if (!c) return;
  if (tab === "products" && editingId) return productFormPanel(c);
  ({ products: productsPanel, categories: categoriesPanel, enquiries: enquiriesPanel }[tab] || productsPanel)(c);
}

function armDelete(btn, originalText, action) {
  if (btn.dataset.armed) { action(); return; }
  btn.dataset.armed = "1";
  btn.dataset.label = btn.textContent;
  btn.textContent = "Confirm delete?";
  btn.classList.add("arm-danger");
  setTimeout(() => {
    if (btn.isConnected) { btn.dataset.armed = ""; btn.textContent = btn.dataset.label || originalText; btn.classList.remove("arm-danger"); }
  }, 3000);
}

/* ---------------- Products ---------------- */
function productsPanel(c) {
  const products = api.getProducts();
  const rows = products.filter((p) =>
    !searchQ || `${p.name} ${p.category} ${p.size}`.toLowerCase().includes(searchQ.toLowerCase()));
  c.innerHTML = `
    <div class="admin-panel-card">
      <div class="admin-head-row">
        <h3>Products (${products.length})</h3>
        <button class="btn btn-accent btn-sm" type="button" id="addProductBtn">+ Add Product</button>
      </div>
      <div class="field" style="max-width:380px;">
        <label for="aSearch">Search products</label>
        <input id="aSearch" type="search" value="${esc(searchQ)}" placeholder="Search name, category, size…">
      </div>
      <div class="table-wrap">
        <table class="admin-table">
          <thead><tr><th>Product</th><th>Category</th><th>Size</th><th style="text-align:right">Actions</th></tr></thead>
          <tbody>
            ${rows.map((p) => `
              <tr>
                <td><strong>${esc(p.name)}</strong></td>
                <td>${esc(p.category)}</td>
                <td>${esc(p.size || "")}</td>
                <td style="text-align:right; white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-edit="${esc(p.id)}">Edit</button>
                  <button class="btn btn-outline btn-sm" type="button" data-del="${esc(p.id)}">Delete</button>
                </td>
              </tr>`).join("") || `<tr><td colspan="4" style="text-align:center; color:var(--muted); padding:24px;">No products match.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
  $("#addProductBtn").addEventListener("click", () => {
    if (!api.getCategories().length) { toast("Add a category first (Categories tab)."); return; }
    editingId = "__new__";
    renderPanel();
  });
  $("#aSearch").addEventListener("input", (e) => {
    searchQ = e.target.value;
    const pos = e.target.selectionStart;
    renderPanel();
    const input = $("#aSearch");
    if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch { /* noop */ } }
  });
  $$("[data-edit]", c).forEach((b) => b.addEventListener("click", () => { editingId = b.dataset.edit; renderPanel(); }));
  $$("[data-del]", c).forEach((b) => b.addEventListener("click", () => {
    armDelete(b, "Delete", () => {
      api.setProducts(api.getProducts().filter((p) => p.id !== b.dataset.del));
      api.onChange();
      render();
      toast("Product deleted.");
    });
  }));
}

function productFormPanel(c) {
  const isNew = editingId === "__new__";
  const p = isNew ? { name: "", category: api.getCategories()[0] || "", size: "", description: "", specs: {}, image: "" }
    : api.getProducts().find((x) => x.id === editingId);
  if (!p) { editingId = null; return productsPanel(c); }
  c.innerHTML = `
    <div class="admin-panel-card" style="max-width:680px;">
      <h3>${isNew ? "Add Product" : "Edit Product"}</h3>
      <form id="productForm" novalidate autocomplete="off">
        <div class="field">
          <label for="pfName">Product name *</label>
          <input id="pfName" name="name" required value="${esc(p.name)}" placeholder="e.g. HDPE Pipe 160mm PN12.5">
          <p class="field-error">Please enter a product name.</p>
        </div>
        <div class="field">
          <label for="pfCat">Category *</label>
          <select id="pfCat" name="category">
            ${api.getCategories().map((cat) => `<option value="${esc(cat)}" ${cat === p.category ? "selected" : ""}>${esc(cat)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="pfSize">Size / short spec *</label>
          <input id="pfSize" name="size" required value="${esc(p.size || "")}" placeholder="e.g. 160mm · PN12.5 · 6m length">
          <p class="field-error">Please enter the size line.</p>
        </div>
        <div class="field">
          <label for="pfDesc">Description</label>
          <textarea id="pfDesc" name="description" rows="3" placeholder="One or two lines about this product">${esc(p.description || "")}</textarea>
        </div>
        <div class="field">
          <label for="pfSpecs">Specifications (one per line: Key: Value)</label>
          <textarea id="pfSpecs" name="specs" rows="4" placeholder="Material: HDPE PE100&#10;Size: 160 mm&#10;Pressure: PN12.5">${esc(specsToText(p.specs))}</textarea>
        </div>
        <div class="field">
          <label for="pfImage">Image URL (optional)</label>
          <input id="pfImage" name="image" type="url" value="${esc(p.image || "")}" placeholder="https://… (leave blank for placeholder)">
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-accent" type="submit">${isNew ? "Add Product" : "Save Changes"}</button>
          <button class="btn btn-outline" type="button" id="pfCancel">Cancel</button>
        </div>
      </form>
    </div>`;
  $("#pfCancel").addEventListener("click", () => { editingId = null; renderPanel(); });
  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameEl = $("#pfName"), sizeEl = $("#pfSize"), catEl = $("#pfCat");
    let ok = true, first = null;
    [[nameEl, !nameEl.value.trim()], [sizeEl, !sizeEl.value.trim()]].forEach(([el, bad]) => {
      el.closest(".field")?.classList.toggle("invalid", bad);
      el.setAttribute("aria-invalid", String(bad));
      if (bad) { ok = false; if (!first) first = el; }
    });
    if (!catEl.value) { ok = false; toast("Please add a category first."); }
    if (!ok) { toast("Please fill the highlighted fields."); first?.focus(); return; }
    const record = {
      name: nameEl.value.trim(),
      category: catEl.value,
      size: sizeEl.value.trim(),
      description: $("#pfDesc").value.trim(),
      specs: textToSpecs($("#pfSpecs").value),
      image: $("#pfImage").value.trim()
    };
    if (isNew) {
      const id = record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36);
      api.setProducts([{ id, ...record }, ...api.getProducts()]);
      toast("Product added.");
    } else {
      api.setProducts(api.getProducts().map((x) => x.id === editingId ? { ...x, ...record } : x));
      toast("Product updated.");
    }
    editingId = null;
    api.onChange();
    render();
  });
  $("#pfName")?.focus();
}

/* ---------------- Categories ---------------- */
function categoriesPanel(c) {
  const cats = api.getCategories();
  const products = api.getProducts();
  c.innerHTML = `
    <div class="admin-panel-card" style="max-width:680px;">
      <h3>${editingCat ? "Edit Classification" : "Add Classification"}</h3>
      <form id="catForm" novalidate autocomplete="off" style="display:flex; gap:10px; flex-wrap:wrap; align-items:end;">
        <div class="field" style="flex:1; min-width:220px; margin-bottom:0;">
          <label for="cfName">Classification name *</label>
          <input id="cfName" name="category" required maxlength="50" value="${esc(editingCat || "")}" placeholder="e.g. Garden Pipes">
          <p class="field-error">Please enter a name.</p>
        </div>
        <button class="btn btn-accent" type="submit">${editingCat ? "Save" : "Add Category"}</button>
        ${editingCat ? `<button class="btn btn-outline" type="button" id="cfCancel">Cancel</button>` : ""}
      </form>
      <div class="table-wrap" style="margin-top:22px;">
        <table class="admin-table">
          <thead><tr><th>Classification</th><th>Products</th><th style="text-align:right">Actions</th></tr></thead>
          <tbody>
            ${cats.map((name) => {
              const n = products.filter((p) => p.category === name).length;
              return `<tr>
                <td><strong>${esc(name)}</strong></td>
                <td>${n}</td>
                <td style="text-align:right; white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-cedit="${esc(name)}">Edit</button>
                  <button class="btn btn-outline btn-sm" type="button" data-cdel="${esc(name)}">Delete</button>
                </td>
              </tr>`;
            }).join("") || `<tr><td colspan="3" style="text-align:center; color:var(--muted); padding:24px;">No categories yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;
  $("#cfCancel")?.addEventListener("click", () => { editingCat = null; renderPanel(); });
  $("#catForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameEl = $("#cfName");
    const name = nameEl.value.trim();
    const bad = !name || api.getCategories().some((x) => x.toLowerCase() === name.toLowerCase() && x !== editingCat);
    nameEl.closest(".field")?.classList.toggle("invalid", bad);
    nameEl.setAttribute("aria-invalid", String(bad));
    if (bad) { toast(name ? "That classification already exists." : "Please enter a name."); nameEl.focus(); return; }
    if (editingCat) {
      const old = editingCat;
      api.setCategories(api.getCategories().map((x) => x === old ? name : x));
      api.setProducts(api.getProducts().map((p) => p.category === old ? { ...p, category: name } : p));
      toast("Classification updated.");
    } else {
      api.setCategories([...api.getCategories(), name]);
      toast("Classification added.");
    }
    editingCat = null;
    api.onChange();
    render();
  });
  $$("[data-cedit]", c).forEach((b) => b.addEventListener("click", () => { editingCat = b.dataset.cedit; renderPanel(); $("#cfName")?.focus(); }));
  $$("[data-cdel]", c).forEach((b) => b.addEventListener("click", () => {
    const name = b.dataset.cdel;
    if (api.getProducts().some((p) => p.category === name)) {
      toast(`Move or delete its products before deleting "${name}".`);
      return;
    }
    armDelete(b, "Delete", () => {
      api.setCategories(api.getCategories().filter((x) => x !== name));
      api.onChange();
      render();
      toast("Classification deleted.");
    });
  }));
}

/* ---------------- Enquiries ---------------- */
async function enquiriesPanel(c) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem("apex-enquiries") || "[]"); } catch { list = []; }
  if (sbConfigured()) {
    c.innerHTML = `<div class="admin-panel-card"><h3>Enquiries</h3><p style="color:var(--muted)">Loading enquiries…</p></div>`;
    try {
      const sbm = await import("./supabase.js");
      const remote = await sbm.sbLoadEnquiries();
      if (remote) list = remote;
    } catch { /* local list already loaded */ }
    if (!c.isConnected) return;
  }
  c.innerHTML = `
    <div class="admin-panel-card">
      <h3>Enquiries (${list.length})</h3>
      ${list.length ? list.map((en) => `
        <div class="enq-card">
          <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <strong>${esc(en.name)} · ${esc(en.id)}</strong>
            <span style="color:var(--muted); font-size:12.5px;">${esc(en.date || "")}</span>
          </div>
          <p style="font-size:13.5px; color:var(--muted); margin:6px 0;">
            <a href="tel:${esc(en.phone || "")}" style="color:var(--navy); font-weight:600;">${esc(en.phone || "")}</a> ·
            <strong style="color:var(--ink)">${esc(en.product || "")}</strong>
          </p>
          <p style="font-size:14px;">${esc(en.message || "")}</p>
          <button class="btn btn-outline btn-sm" type="button" data-edel="${esc(en.id)}" style="margin-top:10px;">Delete</button>
        </div>`).join("")
      : `<p style="color:var(--muted); padding:16px 0;">No enquiries yet. Submissions from the contact form will appear here.</p>`}
    </div>`;
  $$("[data-edel]", c).forEach((b) => b.addEventListener("click", () => {
    armDelete(b, "Delete", () => {
      let cur = [];
      try { cur = JSON.parse(localStorage.getItem("apex-enquiries") || "[]"); } catch { cur = []; }
      cur = cur.filter((x) => x.id !== b.dataset.edel);
      try { localStorage.setItem("apex-enquiries", JSON.stringify(cur)); } catch { /* noop */ }
      if (sbConfigured()) import("./supabase.js").then((sbm) => sbm.sbDeleteEnquiry(b.dataset.edel)).catch(() => {});
      renderPanel();
      toast("Enquiry deleted.");
    });
  }));
}
