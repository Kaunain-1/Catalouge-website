// ===========================================================================
// Admin dashboard — separate overlay app at #/admin.
// Frontend demonstration only: login is a labelled demo gate (not secure),
// all data persists via store.js -> localStorage.
// ===========================================================================
import { save, saveAll, uid, today } from "./store.js";
import { $, $$, esc, toast, imgTag, fmtDate, emailOk, openConfirm } from "./ui.js";

const DEMO_EMAIL = "admin@meridian.example";
const DEMO_PASS = "demo123";
const SESSION_KEY = "meridian-admin-demo";

let api = null;          // { getState, onDataChanged, onReset, openInquiry }
let currentTab = "overview";
let productSearch = "", productCat = "All";
let editingProductId = null;
let editingCategoryId = null;
let currentImage = "";
let inquirySearch = "", inquiryStatus = "All";

const state = () => api.getState();
const authed = () => { try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; } };
const login = () => { try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* noop */ } };
const logout = () => { try { sessionStorage.removeItem(SESSION_KEY); } catch { /* noop */ } };

export function initAdmin(apiArg) {
  api = apiArg;
  $("#adminOpenBtn")?.addEventListener("click", openRoute);
  $("#footerAdminLink")?.addEventListener("click", (e) => { e.preventDefault(); openRoute(); });
  window.addEventListener("hashchange", () => {
    if ((location.hash || "").startsWith("#/admin")) openRoute(false);
    else if (!$("#adminRoot")?.hidden) closeAdmin();
  });
  if ((location.hash || "").startsWith("#/admin")) openRoute(false);
}

function openRoute(push = true) {
  if (push && location.hash !== "#/admin") history.pushState(null, "", "#/admin");
  const root = $("#adminRoot");
  root.hidden = false;
  document.body.style.overflow = "hidden";
  render();
}

function closeAdmin() {
  const root = $("#adminRoot");
  root.hidden = true;
  root.innerHTML = "";
  document.body.style.overflow = "";
  if (location.hash.startsWith("#/admin")) history.replaceState(null, "", "#/");
  api?.onDataChanged?.();
}

/* ---------------- login ---------------- */
function renderLogin() {
  const root = $("#adminRoot");
  root.innerHTML = `
  <div class="admin-login-wrap">
    <form class="admin-login-card" id="adminLoginForm" novalidate>
      <span class="eyebrow">Admin Dashboard</span>
      <h2>Meridian Admin</h2>
      <p>Manage the catalogue, classifications, inquiries, homepage and appearance. Changes apply to the public site immediately.</p>
      <div class="demo-notice"><strong>Frontend demo only — not secure.</strong><br>Use <strong>${DEMO_EMAIL}</strong> / <strong>${DEMO_PASS}</strong>. Data is stored in this browser only (localStorage).</div>
      <div class="field"><label for="admEmail">Email</label><input id="admEmail" type="email" autocomplete="username" placeholder="${DEMO_EMAIL}"></div>
      <div class="field"><label for="admPass">Password</label><input id="admPass" type="password" autocomplete="current-password" placeholder="•••••••">
        <p class="field-error" id="loginError">Demo credentials: ${DEMO_EMAIL} / ${DEMO_PASS}</p></div>
      <button class="btn btn-primary" type="submit" style="width:100%">Sign In to Demo Admin</button>
      <button class="btn btn-ghost btn-sm" type="button" id="loginBack" style="width:100%; margin-top:8px;">← Back to website</button>
    </form>
  </div>`;
  $("#loginBack").addEventListener("click", closeAdmin);
  $("#adminLoginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const em = $("#admEmail").value.trim().toLowerCase();
    const pw = $("#admPass").value;
    if (em === DEMO_EMAIL && pw === DEMO_PASS) {
      login();
      currentTab = "overview";
      render();
      toast("Welcome to the demo admin dashboard.");
    } else {
      $("#admPass").closest(".field")?.classList.add("invalid");
      $("#loginError").style.display = "block";
    }
  });
  $("#admEmail")?.focus();
}

/* ---------------- shell ---------------- */
const TABS = [
  ["overview", "Overview"],
  ["products", "Products"],
  ["categories", "Categories"],
  ["inquiries", "Inquiries"],
  ["homepage", "Homepage"],
  ["settings", "Company Settings"],
  ["appearance", "Appearance"]
];

function render() {
  if (!authed()) return renderLogin();
  const s = state();
  const newInq = s.inquiries.filter((i) => i.status === "New").length;
  $("#adminRoot").innerHTML = `
  <div class="admin-shell" data-theme="${esc(s.appearance.adminTheme === "dark" ? "dark" : "light")}">
    <div class="admin-topbar">
      <div><strong>${esc(s.settings.companyName)} Admin</strong><small>DEMO · localStorage only</small></div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" type="button" id="admViewSite">← View Website</button>
        <button class="btn btn-accent btn-sm" type="button" id="admLogout">Logout</button>
      </div>
    </div>
    <div class="admin-body">
      <aside class="admin-sidebar" aria-label="Admin sections">
        ${TABS.map(([id, label]) => `
          <button type="button" class="side-btn ${currentTab === id ? "active" : ""}" data-tab="${id}">
            ${label}${id === "inquiries" && newInq ? `<span class="count new">${newInq} new</span>` : id === "products" ? `<span class="count">${s.products.length}</span>` : ""}
          </button>`).join("")}
      </aside>
      <div class="admin-main" id="adminMain"></div>
    </div>
  </div>`;
  $("#admViewSite").addEventListener("click", closeAdmin);
  $("#admLogout").addEventListener("click", () => { logout(); closeAdmin(); toast("Logged out of the demo admin."); });
  $$(".side-btn").forEach((b) => b.addEventListener("click", () => {
    currentTab = b.dataset.tab;
    if (currentTab !== "products") editingProductId = null;
    render();
  }));
  renderPanel();
}

function persist() { saveAll(state()); api?.onDataChanged?.(); }
function afterChange(msg) { persist(); render(); if (msg) toast(msg); }

function renderPanel() {
  const main = $("#adminMain");
  if (!main) return;
  ({ overview: panelOverview, products: panelProducts, categories: panelCategories,
     inquiries: panelInquiries, homepage: panelHomepage, settings: panelSettings,
     appearance: panelAppearance }[currentTab] || panelOverview)(main);
  main.scrollTop = 0;
}

/* ---------------- Overview ---------------- */
function panelOverview(main) {
  const s = state();
  const max = Math.max(1, ...s.categories.map((c) => s.products.filter((p) => p.category === c.name).length));
  const recent = [...s.products].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 5);
  const recentInq = s.inquiries.slice(0, 4);
  const card = (v, l) => `<div class="stat-card"><strong>${v}</strong><span>${l}</span></div>`;
  main.innerHTML = `
    <h2>Dashboard Overview</h2>
    <p class="page-sub">Live counts derived from the catalogue in this browser. Everything below updates the public website instantly.</p>
    <div class="stat-cards">
      ${card(s.products.length, "Total products")}
      ${card(s.categories.length, "Categories")}
      ${card(s.products.filter((p) => p.featured).length, "Featured")}
      ${card(s.products.filter((p) => p.availability === "In Stock").length, "In stock")}
      ${card(s.inquiries.filter((i) => i.status === "New").length, "New inquiries")}
    </div>
    <div class="admin-grid-2">
      <div class="panel">
        <h3>Products by category</h3>
        ${s.categories.map((c) => {
          const n = s.products.filter((p) => p.category === c.name).length;
          return `<div class="dist-row"><span>${esc(c.name)}</span><div class="dist-bar"><div class="dist-fill" data-w="${Math.round((n / max) * 100)}"></div></div><b>${n}</b></div>`;
        }).join("") || `<p style="color:var(--muted)">No categories yet.</p>`}
        <h3 style="margin-top:22px;">Quick actions</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" type="button" id="ovAdd">＋ Add product</button>
          <button class="btn btn-outline btn-sm" type="button" id="ovInq">Review inquiries</button>
          <button class="btn btn-outline btn-sm" type="button" id="ovHome">Edit homepage</button>
        </div>
      </div>
      <div class="panel">
        <h3>Recently added products</h3>
        ${recent.map((p) => `
          <div class="recent-row">
            ${imgTag((p.images && p.images[0]) || "", p.name)}
            <div style="flex:1;"><strong>${esc(p.name)}</strong><small>${esc(p.sku || "")} · ${fmtDate(p.createdAt)}</small></div>
            <button class="btn btn-outline btn-sm" type="button" data-ov-view="${esc(p.id)}">View</button>
          </div>`).join("") || `<p style="color:var(--muted)">No products yet.</p>`}
        <h3 style="margin-top:22px;">Latest inquiries</h3>
        ${recentInq.map((i) => `
          <div class="recent-row">
            <div style="flex:1;"><strong>${esc(i.id)} · ${esc(i.name)}</strong><small>${esc(i.product || "General inquiry")} · ${fmtDate(i.date)}</small></div>
            <span class="status-pill ${i.status === "New" ? "status-new" : i.status === "Completed" ? "status-done" : "status-progress"}">${esc(i.status)}</span>
          </div>`).join("") || `<p style="color:var(--muted)">No inquiries yet.</p>`}
      </div>
    </div>`;
  requestAnimationFrame(() => $$(".dist-fill", main).forEach((b) => { b.style.width = b.dataset.w + "%"; }));
  $$("[data-ov-view]", main).forEach((b) => b.addEventListener("click", () => {
    closeAdmin();
    location.hash = `#/product/${b.dataset.ovView}`;
  }));
  $("#ovAdd").addEventListener("click", () => { currentTab = "products"; editingProductId = null; render(); });
  $("#ovInq").addEventListener("click", () => { currentTab = "inquiries"; render(); });
  $("#ovHome").addEventListener("click", () => { currentTab = "homepage"; render(); });
}

/* ---------------- Products ---------------- */
const AVAIL = ["In Stock", "Low Stock", "Made to Order", "Discontinued"];
const lines = (t) => String(t || "").split("\n").map((x) => x.trim()).filter(Boolean);
const specsToText = (o) => Object.entries(o || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
const textToSpecs = (t) => Object.fromEntries(lines(t).map((l) => {
  const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""];
}).filter(([k]) => k));

function panelProducts(main) {
  const s = state();
  if (editingProductId) return productFormPanel(main, s.products.find((p) => p.id === editingProductId));
  if (currentImage === "__new__") { /* falls through to table */ }
  const visible = s.products.filter((p) =>
    (productCat === "All" || p.category === productCat) &&
    (!productSearch || `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(productSearch.toLowerCase())));
  main.innerHTML = `
    <h2>Products</h2>
    <p class="page-sub">${s.products.length} products · changes reflect in the public catalogue immediately.</p>
    <div class="toolbar">
      <input type="search" id="prodSearch" placeholder="Search name or SKU…" value="${esc(productSearch)}" aria-label="Search products">
      <select id="prodCatFilter" aria-label="Filter by category">
        <option value="All">All categories</option>
        ${s.categories.map((c) => `<option value="${esc(c.name)}" ${productCat === c.name ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
      </select>
      <button class="btn btn-accent btn-sm" type="button" id="prodAdd">＋ Add Product</button>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>Product</th><th>Category</th><th>Availability</th><th>Featured</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>
        ${visible.map((p) => `
          <tr>
            <td><div class="cell-prod">${imgTag((p.images && p.images[0]) || "", p.name)}<div><strong>${esc(p.name)}</strong><small>${esc(p.sku || "")}</small></div></div></td>
            <td>${esc(p.category)}<small style="display:block; color:var(--muted)">${esc(p.subcategory || "")}</small></td>
            <td><select class="mini" data-avail="${esc(p.id)}" aria-label="Availability">${AVAIL.map((a) => `<option ${a === p.availability ? "selected" : ""}>${a}</option>`).join("")}</select></td>
            <td><button type="button" class="chip-toggle ${p.featured ? "on" : ""}" data-feat="${esc(p.id)}" aria-pressed="${p.featured}">${p.featured ? "★ Featured" : "☆ Feature"}</button></td>
            <td style="text-align:right"><span class="row-actions">
              <button class="btn btn-outline btn-sm" type="button" data-pview="${esc(p.id)}">View</button>
              <button class="btn btn-outline btn-sm" type="button" data-pedit="${esc(p.id)}">Edit</button>
              <button class="btn btn-outline btn-sm" type="button" data-pdup="${esc(p.id)}">Duplicate</button>
              <button class="btn btn-danger btn-sm" type="button" data-pdel="${esc(p.id)}">Delete</button>
            </span></td>
          </tr>`).join("") || `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:28px;">No products match this filter.</td></tr>`}
        </tbody>
      </table>
    </div>`;
  $("#prodSearch").addEventListener("input", (e) => {
    productSearch = e.target.value;
    const pos = e.target.selectionStart;
    render(); // re-render panel, restore focus/caret
    const input = $("#prodSearch");
    if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch { /* noop */ } }
  });
  $("#prodCatFilter").addEventListener("change", (e) => { productCat = e.target.value; render(); });
  $("#prodAdd").addEventListener("click", () => { editingProductId = "__new__"; currentImage = ""; render(); });
  $$("[data-pedit]", main).forEach((b) => b.addEventListener("click", () => {
    editingProductId = b.dataset.pedit;
    const p = s.products.find((x) => x.id === editingProductId);
    currentImage = (p?.images && p.images[0]) || "";
    render();
  }));
  $$("[data-pview]", main).forEach((b) => b.addEventListener("click", () => {
    closeAdmin(); location.hash = `#/product/${b.dataset.pview}`;
  }));
  $$("[data-avail]", main).forEach((sel) => sel.addEventListener("change", () => {
    const p = s.products.find((x) => x.id === sel.dataset.avail);
    if (!p) return;
    p.availability = sel.value; persist(); render();
    toast(`“${p.name}” is now ${sel.value}.`);
  }));
  $$("[data-feat]", main).forEach((b) => b.addEventListener("click", () => {
    const p = s.products.find((x) => x.id === b.dataset.feat);
    if (!p) return;
    p.featured = !p.featured; persist(); render();
    toast(p.featured ? `“${p.name}” featured on the homepage.` : `“${p.name}” removed from featured.`);
  }));
  $$("[data-pdup]", main).forEach((b) => b.addEventListener("click", async () => {
    const p = s.products.find((x) => x.id === b.dataset.pdup);
    if (!p) return;
    if (!(await openConfirm("Duplicate product?", `Create a copy of “${p.name}”?`, "Duplicate"))) return;
    const copy = JSON.parse(JSON.stringify(p));
    copy.id = uid("p"); copy.name = `${p.name} (copy)`; copy.sku = `${p.sku || "SKU"}-COPY`;
    copy.featured = false; copy.createdAt = today();
    s.products.unshift(copy);
    afterChange("Product duplicated.");
  }));
  $$("[data-pdel]", main).forEach((b) => b.addEventListener("click", async () => {
    const p = s.products.find((x) => x.id === b.dataset.pdel);
    if (!p) return;
    if (!(await openConfirm("Delete product?", `“${p.name}” will be removed from the catalogue. This demo action cannot be undone except by resetting demo data.`, "Delete"))) return;
    s.products = s.products.filter((x) => x.id !== p.id);
    afterChange("Product deleted.");
  }));
}

function productFormPanel(main, p) {
  const s = state();
  const isNew = !p;
  const v = p || { name: "", sku: "", category: s.categories[0]?.name || "", subcategory: "", short: "", description: "", specs: {}, features: [], applications: [], tags: [], availability: "In Stock", featured: false, images: [] };
  const subs = [...new Set([...s.categories.flatMap((c) => c.subcategories || []), ...s.products.map((x) => x.subcategory).filter(Boolean)])];
  main.innerHTML = `
    <h2>${isNew ? "Add Product" : "Edit Product"}</h2>
    <p class="page-sub">${esc(v.name || "New catalogue line")} — saving updates the public catalogue and product page instantly.</p>
    <form class="panel" id="productForm" novalidate>
      <div class="form-grid-2">
        <div class="field"><label for="pfName">Product name *</label><input id="pfName" required value="${esc(v.name)}" placeholder="e.g. TorquePro 20V Drill Driver"></div>
        <div class="field"><label for="pfSku">SKU / product code *</label><input id="pfSku" required value="${esc(v.sku || "")}" placeholder="e.g. MT-PT-2001" maxlength="30">
          <p class="field-error" id="pfSkuError">This SKU is already used by another product.</p></div>
      </div>
      <div class="form-grid-2">
        <div class="field"><label for="pfCat">Category *</label>
          <select id="pfCat">${s.categories.map((c) => `<option value="${esc(c.name)}" ${c.name === v.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="pfSub">Subcategory</label>
          <input id="pfSub" list="pfSubList" value="${esc(v.subcategory || "")}" placeholder="e.g. Drills & Drivers">
          <datalist id="pfSubList">${subs.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div>
      </div>
      <div class="form-grid-2">
        <div class="field"><label for="pfAvail">Availability</label>
          <select id="pfAvail">${AVAIL.map((a) => `<option ${a === v.availability ? "selected" : ""}>${a}</option>`).join("")}</select></div>
        <div class="field"><label for="pfTags">Tags (comma separated)</label>
          <input id="pfTags" value="${esc((v.tags || []).join(", "))}" placeholder="Brushless, 20V Platform"></div>
      </div>
      <div class="field"><label for="pfShort">Short description</label>
        <textarea id="pfShort" rows="2" maxlength="220" placeholder="One-line summary shown on catalogue cards">${esc(v.short || "")}</textarea></div>
      <div class="field"><label for="pfDesc">Full description *</label>
        <textarea id="pfDesc" rows="4" required placeholder="Detailed description buyers and engineers need…">${esc(v.description || "")}</textarea></div>
      <div class="field"><label for="pfSpecs">Specifications (one per line: Key: Value)</label>
        <textarea id="pfSpecs" rows="4" placeholder="Motor: Brushless&#10;Torque: 60 Nm">${esc(specsToText(v.specs))}</textarea></div>
      <div class="form-grid-2">
        <div class="field"><label for="pfFeat">Features &amp; benefits (one per line)</label>
          <textarea id="pfFeat" rows="4">${esc((v.features || []).join("\n"))}</textarea></div>
        <div class="field"><label for="pfApps">Applications (one per line)</label>
          <textarea id="pfApps" rows="4">${esc((v.applications || []).join("\n"))}</textarea></div>
      </div>
      <div class="field"><label for="pfImageUrl">Primary image URL</label>
        <input id="pfImageUrl" type="url" value="${esc(currentImage && currentImage.startsWith("http") ? currentImage : "")}" placeholder="https://…">
        <p class="hint">Or upload below — images are resized in-browser. Leave blank to use a branded fallback.</p></div>
      <div class="field"><label for="pfImageFile">Upload product picture</label>
        <input id="pfImageFile" type="file" accept="image/*">
        <div style="margin-top:8px; display:flex; align-items:center; gap:12px;">
          <img id="pfPreview" alt="Preview" style="width:84px;height:64px;object-fit:cover;border-radius:8px;border:1px solid var(--border); ${currentImage ? "" : "display:none"}">
          <button class="btn btn-danger btn-sm" type="button" id="pfRemoveImg" ${currentImage ? "" : "hidden"}>Remove picture</button>
        </div></div>
      <div class="field"><label for="pfGallery">Gallery image URLs (one per line, optional; first becomes primary if no upload)</label>
        <textarea id="pfGallery" rows="2" placeholder="https://…/detail-1.jpg">${esc(((v.images || []).slice(currentImage ? 1 : 0)).filter((u) => u && u !== currentImage).join("\n"))}</textarea></div>
      <label class="check-row"><input type="checkbox" id="pfFeatured" ${v.featured ? "checked" : ""}> Featured product (shown on homepage)</label>
      <div class="modal-actions" style="justify-content:flex-start;">
        <button class="btn btn-primary" type="submit">${isNew ? "Add Product" : "Save Changes"}</button>
        <button class="btn btn-outline" type="button" id="pfCancel">Cancel</button>
      </div>
    </form>`;
  const preview = $("#pfPreview");
  const syncPreview = () => {
    if (currentImage) { preview.src = currentImage; preview.style.display = ""; $("#pfRemoveImg").hidden = false; }
    else { preview.style.display = "none"; $("#pfRemoveImg").hidden = true; }
  };
  syncPreview();
  $("#pfImageUrl").addEventListener("input", (e) => { currentImage = e.target.value.trim(); syncPreview(); });
  $("#pfImageFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        currentImage = canvas.toDataURL("image/webp", 0.82);
        $("#pfImageUrl").value = "";
        syncPreview();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  $("#pfRemoveImg").addEventListener("click", () => { currentImage = ""; $("#pfImageFile").value = ""; $("#pfImageUrl").value = ""; syncPreview(); });
  $("#pfCancel").addEventListener("click", () => { editingProductId = null; currentImage = ""; render(); });
  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const sku = $("#pfSku").value.trim().toUpperCase();
    const clash = s.products.some((x) => (x.sku || "").toUpperCase() === sku && x.id !== editingProductId);
    $("#pfSku").closest(".field")?.classList.toggle("invalid", clash);
    if (!$("#pfName").value.trim() || !$("#pfDesc").value.trim()) { toast("Product name and full description are required."); return; }
    if (!sku) { toast("Please enter a SKU / product code."); $("#pfSku").focus(); return; }
    if (clash) { toast(`SKU “${sku}” is already used.`); return; }
    const galleryUrls = lines($("#pfGallery").value).filter((u) => /^https?:\/\//i.test(u) || u.startsWith("data:"));
    const images = [...new Set([currentImage, ...galleryUrls].filter(Boolean))];
    const record = {
      name: $("#pfName").value.trim(), sku,
      category: $("#pfCat").value, subcategory: $("#pfSub").value.trim() || "Standard",
      availability: $("#pfAvail").value,
      tags: $("#pfTags").value.split(",").map((x) => x.trim()).filter(Boolean),
      short: $("#pfShort").value.trim() || $("#pfDesc").value.trim().slice(0, 140),
      description: $("#pfDesc").value.trim(),
      specs: textToSpecs($("#pfSpecs").value),
      features: lines($("#pfFeat").value),
      applications: lines($("#pfApps").value),
      featured: $("#pfFeatured").checked,
      images
    };
    if (isNew || editingProductId === "__new__") {
      s.products.unshift({ id: uid("p"), ...record, createdAt: today() });
    } else {
      const idx = s.products.findIndex((x) => x.id === editingProductId);
      s.products[idx] = { ...s.products[idx], ...record };
    }
    editingProductId = null; currentImage = "";
    afterChange("Product saved to the catalogue.");
  });
}

/* ---------------- Categories ---------------- */
function panelCategories(main) {
  const s = state();
  const editing = editingCategoryId ? s.categories.find((c) => c.id === editingCategoryId) : null;
  main.innerHTML = `
    <h2>Categories</h2>
    <p class="page-sub">Category changes reflect in the public catalogue, filters and navigation immediately.</p>
    <form class="panel" id="catForm" novalidate>
      <h3>${editing ? "Edit Classification" : "Add Classification"}</h3>
      <div class="form-grid-2">
        <div class="field"><label for="cfName">Name *</label><input id="cfName" required maxlength="60" value="${esc(editing?.name || "")}" placeholder="e.g. Power Tools"></div>
        <div class="field"><label for="cfImage">Image URL (optional)</label><input id="cfImage" type="url" value="${esc(editing?.image || "")}" placeholder="https://…"></div>
      </div>
      <div class="field"><label for="cfDesc">Description</label><input id="cfDesc" maxlength="160" value="${esc(editing?.description || "")}" placeholder="Shown on category cards and the categories page"></div>
      <div class="field"><label for="cfSubs">Subcategories (comma separated)</label><input id="cfSubs" value="${esc((editing?.subcategories || []).join(", "))}" placeholder="Drills & Drivers, Grinders & Sanders"></div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-primary btn-sm" type="submit">${editing ? "Save Classification" : "Add Classification"}</button>
        ${editing ? `<button class="btn btn-outline btn-sm" type="button" id="cfCancel">Cancel</button>` : ""}
      </div>
    </form>
    <div class="panel">
      <h3>All classifications</h3>
      <div class="table-wrap" style="border:0">
      <table class="data" style="min-width:0">
        <thead><tr><th>Category</th><th>Subcategories</th><th>Products</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>
        ${s.categories.map((c) => {
          const n = s.products.filter((p) => p.category === c.name).length;
          return `<tr>
            <td><div class="cell-prod">${imgTag(c.image, c.name)}<div><strong>${esc(c.name)}</strong><small>${esc(c.description || "No description")}</small></div></div></td>
            <td>${esc((c.subcategories || []).join(", ") || "—")}</td>
            <td><b>${n}</b></td>
            <td style="text-align:right"><span class="row-actions">
              <button class="btn btn-outline btn-sm" type="button" data-cedit="${esc(c.id)}">Edit</button>
              <button class="btn btn-danger btn-sm" type="button" data-cdel="${esc(c.id)}">Delete</button>
            </span></td>
          </tr>`;
        }).join("")}
        </tbody>
      </table>
      </div>
    </div>`;
  $("#cfCancel")?.addEventListener("click", () => { editingCategoryId = null; render(); });
  $("#catForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cfName").value.trim();
    if (!name) { toast("Category name is required."); return; }
    const dup = s.categories.find((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editingCategoryId);
    if (dup) { toast("A category with that name already exists."); return; }
    const data = {
      name, description: $("#cfDesc").value.trim(),
      image: $("#cfImage").value.trim(),
      subcategories: $("#cfSubs").value.split(",").map((x) => x.trim()).filter(Boolean)
    };
    if (editing) {
      const old = editing.name;
      Object.assign(editing, data);
      if (old !== name) s.products.forEach((p) => { if (p.category === old) p.category = name; });
    } else {
      s.categories.push({ id: uid("cat"), ...data });
    }
    editingCategoryId = null;
    afterChange(editing ? "Category updated." : "Category added.");
  });
  $$("[data-cedit]", main).forEach((b) => b.addEventListener("click", () => { editingCategoryId = b.dataset.cedit; render(); }));
  $$("[data-cdel]", main).forEach((b) => b.addEventListener("click", async () => {
    const c = s.categories.find((x) => x.id === b.dataset.cdel);
    if (!c) return;
    if (s.products.some((p) => p.category === c.name)) { toast("Reassign or delete its products before removing this category."); return; }
    if (s.categories.length <= 1) { toast("Keep at least one category."); return; }
    if (!(await openConfirm("Delete category?", `Remove “${c.name}” from the catalogue?`, "Delete"))) return;
    s.categories = s.categories.filter((x) => x.id !== c.id);
    afterChange("Category deleted.");
  }));
}

/* ---------------- Inquiries ---------------- */
function panelInquiries(main) {
  const s = state();
  const rows = s.inquiries.filter((i) =>
    (inquiryStatus === "All" || i.status === inquiryStatus) &&
    (!inquirySearch || `${i.name} ${i.company} ${i.email} ${i.product} ${i.message}`.toLowerCase().includes(inquirySearch.toLowerCase())));
  const pill = (st) => st === "New" ? "status-new" : st === "Completed" ? "status-done" : "status-progress";
  main.innerHTML = `
    <h2>Inquiries</h2>
    <p class="page-sub">Frontend demo inquiries saved in this browser from the public forms.</p>
    <div class="toolbar">
      <input type="search" id="inqSearch" placeholder="Search name, company, email, product…" value="${esc(inquirySearch)}" aria-label="Search inquiries">
      <select id="inqStatusFilter" aria-label="Filter by status">
        <option value="All">All statuses</option>
        ${["New", "In Progress", "Completed"].map((st) => `<option ${inquiryStatus === st ? "selected" : ""}>${st}</option>`).join("")}
      </select>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>Inquiry</th><th>Customer</th><th>Product</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>
        ${rows.map((i) => `
          <tr>
            <td><strong>${esc(i.id)}</strong><small style="display:block; color:var(--muted)">${fmtDate(i.date)}</small></td>
            <td><strong>${esc(i.name)}</strong><small style="display:block; color:var(--muted)">${esc(i.company || "—")} · <a href="mailto:${esc(i.email)}" style="color:var(--primary)">${esc(i.email)}</a>${i.phone ? " · " + esc(i.phone) : ""}</small>
              <small style="display:block; color:var(--muted); max-width:340px;">${esc(i.message || "")}</small></td>
            <td>${esc(i.product || "General inquiry")}</td>
            <td><span class="status-pill ${pill(i.status)}" style="margin-right:8px">${esc(i.status)}</span>
              <select class="mini" data-inqstatus="${esc(i.id)}" aria-label="Set status for ${esc(i.id)}">
                ${["New", "In Progress", "Completed"].map((st) => `<option ${st === i.status ? "selected" : ""}>${st}</option>`).join("")}
              </select></td>
            <td style="text-align:right"><button class="btn btn-danger btn-sm" type="button" data-inqdel="${esc(i.id)}">Delete</button></td>
          </tr>`).join("") || `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:28px;">No inquiries match this filter.</td></tr>`}
        </tbody>
      </table>
    </div>`;
  $("#inqSearch").addEventListener("input", (e) => {
    inquirySearch = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const input = $("#inqSearch");
    if (input) { input.focus(); try { input.setSelectionRange(pos, pos); } catch { /* noop */ } }
  });
  $("#inqStatusFilter").addEventListener("change", (e) => { inquiryStatus = e.target.value; render(); });
  $$("[data-inqstatus]", main).forEach((sel) => sel.addEventListener("change", () => {
    const item = s.inquiries.find((x) => x.id === sel.dataset.inqstatus);
    if (!item) return;
    item.status = sel.value;
    save("inquiries", s.inquiries); persist(); render();
    toast(`Inquiry ${item.id} marked “${item.status}”.`);
  }));
  $$("[data-inqdel]", main).forEach((b) => b.addEventListener("click", async () => {
    if (!(await openConfirm("Delete inquiry?", "This demo inquiry will be removed from this browser.", "Delete"))) return;
    s.inquiries = s.inquiries.filter((x) => x.id !== b.dataset.inqdel);
    save("inquiries", s.inquiries);
    afterChange("Inquiry deleted.");
  }));
}

/* ---------------- Homepage ---------------- */
function panelHomepage(main) {
  const s = state();
  const h = s.homepage;
  main.innerHTML = `
    <h2>Homepage Customization</h2>
    <p class="page-sub">Hero copy, statistics, company introduction and section visibility — applied to the public homepage immediately.</p>
    <form class="panel" id="homeForm">
      <h3>Hero</h3>
      <div class="field"><label for="hfEyebrow">Eyebrow</label><input id="hfEyebrow" maxlength="80" value="${esc(h.heroEyebrow || "")}"></div>
      <div class="field"><label for="hfHeadline">Headline</label><input id="hfHeadline" maxlength="120" value="${esc(h.heroHeadline || "")}"></div>
      <div class="field"><label for="hfDesc">Description</label><textarea id="hfDesc" rows="3" maxlength="300">${esc(h.heroDescription || "")}</textarea></div>
      <div class="form-grid-2">
        <div class="field"><label for="hfImage">Hero image URL (blank = default)</label><input id="hfImage" type="url" value="${esc(h.heroImage || "")}" placeholder="https://…"></div>
        <div class="field"><label for="hfCtaText">Main CTA text</label><input id="hfCtaText" maxlength="40" value="${esc(h.ctaText || "")}"></div>
      </div>
      <div class="field"><label for="hfCtaDest">CTA destination</label>
        <select id="hfCtaDest">
          ${[["#/products", "Product catalogue"], ["#/", "Homepage top"], ["#/contact", "Contact / quotation"], ["#/categories", "Categories"], ["#/about", "About us"]].map(([v, l]) => `<option value="${esc(v)}" ${h.ctaDestination === v ? "selected" : ""}>${l}</option>`).join("")}
        </select></div>
      <div class="field"><label for="hfIntro">Company introduction (Why Choose Us section)</label>
        <textarea id="hfIntro" rows="3" maxlength="500" placeholder="Leave blank for the default introduction">${esc(h.intro || "")}</textarea></div>
      <h3 style="margin-top:8px;">Statistics band</h3>
      ${(h.stats || []).map((st, i) => `
        <div class="form-grid-2">
          <div class="field"><label for="hsVal${i}">Value ${i + 1}</label><input id="hsVal${i}" type="number" min="0" value="${Number(st.value) || 0}"></div>
          <div class="field"><label for="hsLab${i}">Label ${i + 1} (suffix after value, e.g. +)</label>
            <div style="display:flex; gap:8px;">
              <input id="hsSuf${i}" style="width:76px" maxlength="2" value="${esc(st.suffix || "")}" aria-label="Suffix">
              <input id="hsLab${i}" style="flex:1" maxlength="40" value="${esc(st.label || "")}" aria-label="Label">
            </div></div>
        </div>`).join("")}
      <h3 style="margin-top:8px;">Section visibility</h3>
      <label class="check-row"><input type="checkbox" id="hvFeatured" ${h.showFeatured !== false ? "checked" : ""}> Featured, Popular &amp; Latest product sections</label>
      <label class="check-row"><input type="checkbox" id="hvStats" ${h.showStats !== false ? "checked" : ""}> Statistics band</label>
      <label class="check-row"><input type="checkbox" id="hvWhy" ${h.showWhy !== false ? "checked" : ""}> Why Choose Us</label>
      <label class="check-row"><input type="checkbox" id="hvInd" ${h.showIndustries !== false ? "checked" : ""}> Industries section (homepage)</label>
      <label class="check-row"><input type="checkbox" id="hvTrust" ${h.showTrust !== false ? "checked" : ""}> Customer testimonials</label>
      <div class="modal-actions" style="justify-content:flex-start;">
        <button class="btn btn-primary" type="submit">Save Homepage</button>
      </div>
    </form>`;
  $("#homeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    Object.assign(h, {
      heroEyebrow: $("#hfEyebrow").value.trim(),
      heroHeadline: $("#hfHeadline").value.trim() || h.heroHeadline,
      heroDescription: $("#hfDesc").value.trim(),
      heroImage: $("#hfImage").value.trim(),
      ctaText: $("#hfCtaText").value.trim() || "Browse the Catalogue",
      ctaDestination: $("#hfCtaDest").value,
      intro: $("#hfIntro").value.trim(),
      showFeatured: $("#hvFeatured").checked,
      showStats: $("#hvStats").checked,
      showWhy: $("#hvWhy").checked,
      showIndustries: $("#hvInd").checked,
      showTrust: $("#hvTrust").checked
    });
    h.stats = (h.stats || []).map((st, i) => ({
      value: Number($(`#hsVal${i}`)?.value) || 0,
      suffix: $(`#hsSuf${i}`)?.value || "",
      label: $(`#hsLab${i}`)?.value || st.label
    }));
    save("homepage", h);
    persist();
    toast("Homepage updated.");
    render();
  });
}

/* ---------------- Settings ---------------- */
function panelSettings(main) {
  const s = state();
  const v = s.settings;
  main.innerHTML = `
    <h2>Company Settings</h2>
    <p class="page-sub">Applied to the header, footer and contact pages immediately.</p>
    <form class="panel" id="settingsForm">
      <div class="form-grid-2">
        <div class="field"><label for="sfName">Company name (short)</label><input id="sfName" maxlength="40" value="${esc(v.companyName)}"></div>
        <div class="field"><label for="sfFull">Company full name</label><input id="sfFull" maxlength="70" value="${esc(v.companyFull)}"></div>
      </div>
      <div class="field"><label for="sfTag">Tagline</label><input id="sfTag" maxlength="90" value="${esc(v.tagline)}"></div>
      <div class="form-grid-2">
        <div class="field"><label for="sfEmail">Email</label><input id="sfEmail" type="email" value="${esc(v.email)}"></div>
        <div class="field"><label for="sfPhone">Phone / WhatsApp</label><input id="sfPhone" value="${esc(v.phone)}" placeholder="+91 …"></div>
      </div>
      <div class="field"><label for="sfAddr">Address</label><input id="sfAddr" maxlength="160" value="${esc(v.address)}"></div>
      <div class="form-grid-2">
        <div class="field"><label for="sfHours">Business hours</label><input id="sfHours" maxlength="60" value="${esc(v.hours)}"></div>
        <div class="field"><label for="sfFooter">Footer text</label><input id="sfFooter" maxlength="200" value="${esc(v.footerText)}"></div>
      </div>
      <div class="form-grid-2">
        <div class="field"><label for="sfLinkedIn">LinkedIn URL</label><input id="sfLinkedIn" type="url" value="${esc(v.linkedin || "")}" placeholder="https://linkedin.com/company/…"></div>
        <div class="field"><label for="sfX">X (Twitter) URL</label><input id="sfX" type="url" value="${esc(v.x || "")}" placeholder="https://x.com/…"></div>
      </div>
      <button class="btn btn-primary" type="submit">Save Settings</button>
    </form>
    <div class="panel">
      <h3>Demonstration data</h3>
      <p style="color:var(--muted); font-size:14px; margin-bottom:14px;">Restore the starter catalogue, categories, inquiries and settings exactly as shipped.</p>
      <button class="btn btn-danger" type="button" id="resetDemo">Reset demo data</button>
    </div>`;
  $("#settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    Object.assign(v, {
      companyName: $("#sfName").value.trim() || v.companyName,
      companyFull: $("#sfFull").value.trim() || v.companyFull,
      tagline: $("#sfTag").value.trim(),
      email: $("#sfEmail").value.trim() || v.email,
      phone: $("#sfPhone").value.trim() || v.phone,
      phoneIntl: $("#sfPhone").value.replace(/[^\d]/g, "") || v.phoneIntl,
      address: $("#sfAddr").value.trim(),
      hours: $("#sfHours").value.trim(),
      footerText: $("#sfFooter").value.trim(),
      linkedin: $("#sfLinkedIn").value.trim(),
      x: $("#sfX").value.trim()
    });
    if (!emailOk(v.email)) { toast("Please enter a valid company email."); return; }
    save("settings", v);
    persist();
    toast("Company settings saved.");
    render();
  });
  $("#resetDemo").addEventListener("click", async () => {
    if (!(await openConfirm("Reset demo data?", "All local products, categories, inquiries, settings and appearance changes will be replaced with the starter demo data.", "Reset data"))) return;
    api?.onReset?.();
    currentTab = "overview";
    render();
    toast("Demo data restored.");
  });
}

/* ---------------- Appearance ---------------- */
function panelAppearance(main) {
  const s = state();
  const a = s.appearance;
  const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : d);
  main.innerHTML = `
    <h2>Appearance</h2>
    <p class="page-sub">Brand colours and typography update the public website live. The admin theme affects this dashboard only.</p>
    <form class="panel" id="appearanceForm">
      <div class="form-grid-2">
        <div class="field"><label>Primary brand colour</label>
          <div class="color-row"><input type="color" id="afPrimary" value="${hex(a.primary, "#12141a")}"><code id="afPrimaryVal">${esc(hex(a.primary, "#12141a").toUpperCase())}</code></div></div>
        <div class="field"><label>Accent colour</label>
          <div class="color-row"><input type="color" id="afAccent" value="${hex(a.accent, "#6c5ce7")}"><code id="afAccentVal">${esc(hex(a.accent, "#6c5ce7").toUpperCase())}</code></div></div>
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Secondary colour</label>
          <div class="color-row"><input type="color" id="afSecondary" value="${hex(a.secondary, "#5b6472")}"><code id="afSecondaryVal">${esc(hex(a.secondary, "#5b6472").toUpperCase())}</code></div></div>
        <div class="field"><label for="afAdminTheme">Admin dashboard theme</label>
          <select id="afAdminTheme">
            <option value="light" ${a.adminTheme !== "dark" ? "selected" : ""}>Light</option>
            <option value="dark" ${a.adminTheme === "dark" ? "selected" : ""}>Dark</option>
          </select></div>
      </div>
      <div class="field"><label for="afFont">Typography</label>
        <select id="afFont">
          <option value="condensed" ${a.font === "condensed" ? "selected" : ""}>Anton condensed headings (default)</option>
          <option value="dossier" ${a.font === "dossier" ? "selected" : ""}>Archivo headings</option>
          <option value="serif" ${a.font === "serif" ? "selected" : ""}>Instrument Serif headings</option>
          <option value="inter" ${a.font === "inter" ? "selected" : ""}>Inter throughout</option>
        </select>
        <p class="hint">Logo note: the header wordmark updates with the company name in Company Settings; colours below rebrand the whole site.</p></div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" type="submit">Apply Appearance</button>
        <button class="btn btn-outline" type="button" id="afReset">Reset to brand defaults</button>
      </div>
    </form>`;
  const bindCode = (input, code) => $(`#${input}`)?.addEventListener("input", (e) => { $(`#${code}`).textContent = e.target.value.toUpperCase(); });
  bindCode("afPrimary", "afPrimaryVal"); bindCode("afAccent", "afAccentVal"); bindCode("afSecondary", "afSecondaryVal");
  $("#appearanceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    Object.assign(a, {
      primary: $("#afPrimary").value, accent: $("#afAccent").value, secondary: $("#afSecondary").value,
      font: $("#afFont").value, adminTheme: $("#afAdminTheme").value
    });
    save("appearance", a);
    persist();
    toast("Appearance applied across the site.");
    render();
  });
  $("#afReset").addEventListener("click", () => {
    Object.assign(a, { primary: "#12141a", secondary: "#5b6472", accent: "#6c5ce7", font: "condensed", adminTheme: "light" });
    save("appearance", a);
    persist();
    toast("Appearance reset to brand defaults.");
    render();
  });
}
