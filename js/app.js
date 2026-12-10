// ===========================================================================
// Meridian Industrial Supplies — public storefront (hash-routed SPA)
// Routes: #/ (home) · #/products · #/product/:id · #/categories
//         #/industries · #/about · #/contact · #/privacy · #/admin
// All state lives in store.js (localStorage). Admin UI is in admin.js.
// ===========================================================================
import { loadState, save, resetDemo, uid, today } from "./store.js";
import { industries, testimonials, CATEGORY_IMAGES } from "./data.js";
import { $, $$, esc, toast, imgTag, artFallback, fmtDate, emailOk, markInvalid } from "./ui.js";
import { initMesh } from "./mesh.js";

let state = loadState();
const view = $("#view");

/* ---------------- state helpers ---------------- */
const catByName = (name) => state.categories.find((c) => c.name === name);
const prodById = (id) => state.products.find((p) => p.id === id);
const availClass = (a) => (a === "In Stock" ? "in" : a === "Low Stock" ? "low" : "out");

/* ---------------- appearance + chrome ---------------- */
function applyAppearance() {
  const a = state.appearance;
  const root = document.documentElement.style;
  if (/^#[0-9a-f]{6}$/i.test(a.primary || "")) root.setProperty("--primary", a.primary);
  if (/^#[0-9a-f]{6}$/i.test(a.secondary || "")) root.setProperty("--secondary", a.secondary);
  if (/^#[0-9a-f]{6}$/i.test(a.accent || "")) root.setProperty("--accent", a.accent);
  const fonts = {
    jakarta: ['"Plus Jakarta Sans", "Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'],
    serif: ['"Instrument Serif", Georgia, serif', '"Inter", system-ui, sans-serif'],
    inter: ['"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif']
  };
  const [disp, body] = fonts[a.font] || fonts.jakarta;
  root.setProperty("--font-display", disp);
  root.setProperty("--font-body", body);
}

function applyChrome() {
  const s = state.settings;
  document.title = document.title.includes("|")
    ? document.title
    : `${s.companyFull} | Industrial Tools & Equipment Catalog — India`;
  const brandShort = (s.companyName || "Meridian").trim().split(/\s+/)[0] || "Meridian";
  const brandSub = (s.companyFull || "").trim().split(/\s+/).slice(1).join(" ") || "Industrial Supplies";
  $("#brandName").textContent = brandShort;
  $("#brandTag").textContent = brandSub;
  $("#footerBrandName").textContent = brandShort;
  $("#footerBrandTag").textContent = brandSub;
  const email = $("#topEmail");
  email.href = `mailto:${s.email}`; email.textContent = s.email;
  const phone = $("#topPhone");
  phone.href = `tel:+${s.phoneIntl}`; phone.textContent = s.phone;
  $("#topAddress").textContent = `${s.address.split(",").slice(-2).join(",").trim()} · Pan-India dispatch`;
  $("#footerText").textContent = s.footerText;
  $("#footerAddress").textContent = s.address;
  const fe = $("#footerEmail"); fe.href = `mailto:${s.email}`; fe.textContent = s.email;
  const fp = $("#footerPhone"); fp.href = `tel:+${s.phoneIntl}`; fp.textContent = s.phone;
  $("#footerHours").textContent = s.hours;
  $("#footerCopy").textContent = `© ${new Date().getFullYear()} ${s.companyFull}. All rights reserved.`;
  const socials = [];
  if (s.linkedin) socials.push(`<a href="${esc(s.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`);
  if (s.x) socials.push(`<a href="${esc(s.x)}" target="_blank" rel="noopener noreferrer">X ↗</a>`);
  $("#footerSocials").innerHTML = socials.join(" · ");
  $("#footerCats").innerHTML = state.categories
    .map((c) => `<a href="#/products?cat=${encodeURIComponent(c.name)}">${esc(c.name)}</a>`).join("");
}

function setMeta(title, desc) {
  document.title = title;
  const m = document.querySelector('meta[name="description"]');
  if (m && desc) m.setAttribute("content", desc);
}

/* ---------------- shared fragments ---------------- */
function productCard(p, delay = 0) {
  return `
  <article class="product-card" style="animation-delay:${delay}ms">
    <div class="product-media">
      ${imgTag((p.images && p.images[0]) || "", p.name)}
      ${p.featured ? `<span class="badge">Featured</span>` : ""}
      <span class="avail ${availClass(p.availability)}">${esc(p.availability)}</span>
    </div>
    <div class="product-body">
      <p class="product-cat">${esc(p.category)} · ${esc(p.subcategory || "")}</p>
      <h3>${esc(p.name)}</h3>
      <p class="sku">SKU ${esc(p.sku || "")}</p>
      <p class="short">${esc(p.short || p.description || "")}</p>
      <div class="card-actions">
        <a class="btn btn-outline btn-sm" href="#/product/${esc(p.id)}">Details ↗</a>
        <button class="btn btn-primary btn-sm" type="button" data-inquire="${esc(p.id)}">Inquire</button>
      </div>
    </div>
  </article>`;
}

function bindInquire(scope = document) {
  $$("[data-inquire]", scope).forEach((b) =>
    b.addEventListener("click", () => openInquiry(b.dataset.inquire)));
}

function skeletonCards(n = 6) {
  return Array.from({ length: n }, () => `
    <div class="skeleton" aria-hidden="true">
      <div class="skel" style="height:190px"></div>
      <div style="padding:18px">
        <div class="skel" style="height:12px;width:55%;border-radius:6px;margin-bottom:10px"></div>
        <div class="skel" style="height:16px;width:85%;border-radius:6px;margin-bottom:8px"></div>
        <div class="skel" style="height:12px;width:70%;border-radius:6px"></div>
      </div>
    </div>`).join("");
}

/* ---------------- views ---------------- */
// Editorial accent: last two headline words render in italic serif.
const headlineHTML = (t) => {
  const parts = esc(t || "").split(/\s+/).filter(Boolean);
  if (parts.length > 3) return `${parts.slice(0, -2).join(" ")} <em>${parts.slice(-2).join(" ")}</em>`;
  return esc(t || "");
};

function HomeView() {
  const h = state.homepage;
  const latest = [...state.products].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 4);
  const heroImg = h.heroImage || CATEGORY_IMAGES.hero;
  return `
  <section class="hero">
    <canvas class="mesh-canvas" id="meshCanvas" aria-hidden="true"></canvas>
    <div class="container hero-in">
      <div>
        <span class="hero-badge"><span class="dot"></span>${esc(h.heroEyebrow)}</span>
        <h1>${headlineHTML(h.heroHeadline)}</h1>
        <p>${esc(h.heroDescription)}</p>
        <div class="hero-actions">
          <a class="btn btn-accent" href="${esc(h.ctaDestination || "#/products")}">${esc(h.ctaText || "Browse the Catalogue")} ↗</a>
          <a class="btn btn-outline" href="#/contact">Talk to Sales</a>
        </div>
      </div>
      <figure class="hero-visual reveal">
        ${imgTag(heroImg, "Engineers reviewing equipment specifications")}
        <div class="hero-chip chip-a"><strong>48 Hours</strong><span>Ex-stock dispatch</span></div>
        <div class="hero-chip chip-b"><strong>28 States</strong><span>Pan-India delivery</span></div>
      </figure>
    </div>
  </section>

  ${h.showStats !== false ? `
  <section class="section" style="padding-top:0; margin-top:-34px; position:relative; z-index:2;">
    <div class="container">
      <div class="stats-band reveal" id="statsBand">
        ${(h.stats || []).map((s) => `
          <div class="stat-cell"><strong><span data-count data-target="${Number(s.value) || 0}">0</span>${esc(s.suffix || "")}</strong><span>${esc(s.label)}</span></div>`).join("")}
      </div>
    </div>
  </section>` : ""}

  <section class="section" style="padding-top:20px">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Product Classification</span>
        <h2>Six Departments, One Purchase Order</h2>
        <p>Consolidate tools, handling equipment, safety gear and packaging into a single vendor relationship — with GST billing and specification support included.</p>
      </div>
      <div class="grid grid-cats">
        ${state.categories.map((c, i) => {
          const n = state.products.filter((p) => p.category === c.name).length;
          return `
          <a class="cat-card reveal" href="#/products?cat=${encodeURIComponent(c.name)}" style="transition-delay:${i * 40}ms">
            ${imgTag(c.image || (catByName(c.name)?.image || ""), c.name)}
            <div class="cat-body">
              <h3>${esc(c.name)}</h3>
              <p>${esc(c.description || "")}</p>
              <span class="cat-meta"><span>${n} products</span><span>Browse ↗</span></span>
            </div>
          </a>`;
        }).join("")}
      </div>
    </div>
  </section>

  ${h.showFeatured !== false ? `
  <section class="section alt">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">New to the Catalogue</span>
        <h2>Latest Additions</h2>
        <p>The newest equipment and consumables added across all departments.</p>
      </div>
      <div class="grid grid-products">${latest.map((p, i) => productCard(p, i * 60)).join("")}</div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Complete Range</span>
        <h2>All Products</h2>
        <p>Every line in the catalogue — ${state.products.length} products across ${state.categories.length} departments. Search or filter right here, or open the full catalogue for subcategory and availability filters.</p>
      </div>
      <div class="home-catalog">
        <aside class="home-filters" aria-label="Product preview filters">
          <div class="field" style="margin-bottom:14px;">
            <label for="homeSearch">Search name / SKU</label>
            <input id="homeSearch" type="search" placeholder="e.g. pallet truck, MT-PT…">
          </div>
          <div class="field" style="margin-bottom:0;">
            <label>Category</label>
            <div class="cat-list" id="homeCatList"></div>
          </div>
          <button class="btn btn-outline btn-sm" type="button" id="homeClear" style="width:100%; margin-top:16px;">Clear filters</button>
          <a class="btn btn-accent btn-sm" href="#/products" style="width:100%; margin-top:10px;">Open Full Catalogue ↗</a>
        </aside>
        <div class="home-panel">
          <div class="home-panel-meta">
            <strong id="homeResultCount"></strong>
            <span>Scroll to browse</span>
          </div>
          <div class="home-box" id="homeCatalogBox" tabindex="0" aria-label="Product preview list. Scroll inside this panel to browse products.">
            <div class="grid grid-products" id="homeCatalogGrid"></div>
          </div>
        </div>
      </div>
    </div>
  </section>` : ""}

  ${h.showWhy !== false ? `
  <section class="section">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Why Choose Us</span>
        <h2>Built for B2B Buying by Engineers, Not Just Price Lists</h2>
        <p>${esc(h.intro || "Every line in this catalogue carries verified specifications, warranty support and a named sales engineer — so your purchase order survives audit and your site team gets equipment that simply works.")}</p>
      </div>
      <div class="grid grid-3">
        ${[
          ["01", "Specification-Matched Supply", "Share your BOQ or drawing; we confirm model, rating and standard before dispatch — no silent substitutions."],
          ["02", "Certified, Auditable Brands", "IS / IEC / EN marked products with test certificates available for vendor-registration and safety audits."],
          ["03", "Pan-India Dispatch & GST Billing", "Ex-stock lines leave Pune within 48 hours. GST invoices make input tax credit straightforward for buyers."],
          ["04", "After-Sales & Spares Support", "Service kits, spares and consumables stocked locally, with turnaround commitments on warranty claims."]
        ].map(([n, t, d]) => `<article class="info-card reveal"><span class="card-dot" aria-hidden="true"></span><h3>${t}</h3><p>${d}</p></article>`).join("")}
      </div>
    </div>
  </section>` : ""}

  ${h.showIndustries !== false ? `
  <section class="section alt">
    <div class="container">
      <div class="section-head center reveal">
        <span class="eyebrow">Where We Supply</span>
        <h2>Industries We Serve</h2>
      </div>
      <div class="grid grid-3">
        ${industries.map((ind) => `<article class="info-card reveal"><span class="card-dot" aria-hidden="true"></span><h3>${esc(ind.title)}</h3><p>${esc(ind.text)}</p></article>`).join("")}
      </div>
      <p style="text-align:center; margin-top:28px;"><a class="btn btn-outline" href="#/industries">Explore industries ↗</a></p>
    </div>
  </section>` : ""}

  ${h.showTrust !== false ? `
  <section class="section">
    <div class="container">
      <div class="section-head center reveal">
        <span class="eyebrow">Customer Trust</span>
        <h2>What Procurement Teams Tell Us</h2>
      </div>
      <div class="grid grid-3">
        ${testimonials.map((t) => `
          <article class="testi-card reveal">
            <p class="stars" aria-label="5 star rating">★★★★★</p>
            <blockquote>“${esc(t.quote)}”</blockquote>
            <p class="who"><strong>${esc(t.name)}</strong><span>${esc(t.role)}</span></p>
          </article>`).join("")}
      </div>
    </div>
  </section>` : ""}

  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="cta-band reveal">
        <div>
          <h2>Have a BOQ? Send It — We Reply Within One Business Day</h2>
          <p>Attach item descriptions, quantities and destination city. Our sales engineers confirm pricing, GST, freight and lead time.</p>
        </div>
        <a class="btn btn-accent" href="#/contact">Request a Quotation ↗</a>
      </div>
    </div>
  </section>`;
}

/* --- Homepage All Products preview (mini catalogue) --- */
const homeCatalog = { q: "", cat: "All" };
function renderHomeCatalog() {
  const listEl = $("#homeCatList");
  const grid = $("#homeCatalogGrid");
  if (!listEl || !grid) return;
  listEl.innerHTML = [
    `<button type="button" class="cat-btn ${homeCatalog.cat === "All" ? "active" : ""}" data-home-cat="All">All Products <span>${state.products.length}</span></button>`,
    ...state.categories.map((c) => {
      const n = state.products.filter((p) => p.category === c.name).length;
      return `<button type="button" class="cat-btn ${homeCatalog.cat === c.name ? "active" : ""}" data-home-cat="${esc(c.name)}">${esc(c.name)} <span>${n}</span></button>`;
    })
  ].join("");
  const q = homeCatalog.q.trim().toLowerCase();
  const filtered = state.products.filter((p) =>
    (homeCatalog.cat === "All" || p.category === homeCatalog.cat) &&
    (!q || `${p.name} ${p.sku || ""} ${p.category} ${p.subcategory || ""}`.toLowerCase().includes(q)));
  const countEl = $("#homeResultCount");
  if (countEl) countEl.textContent = `${filtered.length} of ${state.products.length} products`;
  grid.innerHTML = filtered.length
    ? filtered.map((p, i) => productCard(p, Math.min(i, 8) * 40)).join("")
    : `<div class="empty-state"><h3>No products match</h3><p>Try another search or category.</p></div>`;
  const box = $("#homeCatalogBox");
  if (box) box.scrollTop = 0;
  bindInquire(grid);
  $$("#homeCatList [data-home-cat]").forEach((b) => b.addEventListener("click", () => {
    homeCatalog.cat = b.dataset.homeCat;
    renderHomeCatalog();
  }));
}
function bindHomeCatalog() {
  if (!$("#homeCatalogGrid")) return;
  renderHomeCatalog();
  $("#homeSearch")?.addEventListener("input", (e) => { homeCatalog.q = e.target.value; renderHomeCatalog(); });
  $("#homeClear")?.addEventListener("click", () => {
    homeCatalog.q = ""; homeCatalog.cat = "All";
    const s = $("#homeSearch"); if (s) s.value = "";
    renderHomeCatalog();
  });
}

/* --- Catalogue state (module-level so filters survive re-renders) --- */
const catalog = { q: "", cat: "All", sub: "All", avail: "All", featured: false, sort: "name" };

function filteredProducts() {
  const q = catalog.q.trim().toLowerCase();
  let list = state.products.filter((p) => {
    if (catalog.cat !== "All" && p.category !== catalog.cat) return false;
    if (catalog.sub !== "All" && p.subcategory !== catalog.sub) return false;
    if (catalog.avail !== "All" && p.availability !== catalog.avail) return false;
    if (catalog.featured && !p.featured) return false;
    if (q) {
      const hay = `${p.name} ${p.sku} ${p.category} ${p.subcategory} ${p.description} ${(p.tags || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (catalog.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  else if (catalog.sort === "newest") list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  else if (catalog.sort === "featured") list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  return list;
}

function ProductsView(params) {
  if (params.get("cat")) catalog.cat = params.get("cat");
  const list = filteredProducts();
  const subs = [...new Set(state.products
    .filter((p) => catalog.cat === "All" || p.category === catalog.cat)
    .map((p) => p.subcategory).filter(Boolean))];
  if (!subs.includes(catalog.sub)) catalog.sub = "All";
  const availOpts = ["All", "In Stock", "Low Stock", "Made to Order", "Discontinued"];
  return `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="#/">Home</a> · Products</p>
      <h1 class="page-title" style="color:#fff">Product Catalogue</h1>
      <p>Search by name or SKU, narrow by category and subcategory, and check live availability before you raise the PO.</p>
    </div>
  </section>
  <section class="section" style="padding-top:36px">
    <div class="container catalog-layout">
      <aside class="filters" aria-label="Catalogue filters">
        <h3>Filters</h3>
        <div class="field">
          <label for="fSearch">Search name / SKU</label>
          <input id="fSearch" type="search" placeholder="e.g. pallet truck, MT-PT…" value="${esc(catalog.q)}">
        </div>
        <div class="field">
          <label>Category</label>
          <div class="cat-list" id="fCatList">
            <button type="button" class="cat-btn ${catalog.cat === "All" ? "active" : ""}" data-cat="All">All Products <span>${state.products.length}</span></button>
            ${state.categories.map((c) => {
              const n = state.products.filter((p) => p.category === c.name).length;
              return `<button type="button" class="cat-btn ${catalog.cat === c.name ? "active" : ""}" data-cat="${esc(c.name)}">${esc(c.name)} <span>${n}</span></button>`;
            }).join("")}
          </div>
        </div>
        <div class="field">
          <label for="fSub">Subcategory</label>
          <select id="fSub">
            <option value="All">All subcategories</option>
            ${subs.map((s) => `<option value="${esc(s)}" ${catalog.sub === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="fAvail">Availability</label>
          <select id="fAvail">
            ${availOpts.map((a) => `<option value="${a}" ${catalog.avail === a ? "selected" : ""}>${a === "All" ? "All availability" : a}</option>`).join("")}
          </select>
        </div>
        <label class="check-row"><input type="checkbox" id="fFeatured" ${catalog.featured ? "checked" : ""}> Featured products only</label>
        <button class="btn btn-outline btn-sm" type="button" id="fClear" style="width:100%; margin-top:14px;">Clear all filters</button>
      </aside>
      <div>
        <div class="catalog-meta">
          <p class="result-count">${list.length} of ${state.products.length} products<small>${esc(catalog.cat === "All" ? "All categories" : catalog.cat)}${catalog.sub !== "All" ? " · " + esc(catalog.sub) : ""}${catalog.featured ? " · Featured only" : ""}</small></p>
          <label class="sort-wrap">Sort
            <select id="fSort" aria-label="Sort products">
              <option value="name" ${catalog.sort === "name" ? "selected" : ""}>Name A–Z</option>
              <option value="newest" ${catalog.sort === "newest" ? "selected" : ""}>Newest first</option>
              <option value="featured" ${catalog.sort === "featured" ? "selected" : ""}>Featured first</option>
            </select>
          </label>
        </div>
        <div class="grid grid-products" id="catalogGrid">
          ${list.length ? list.map((p, i) => productCard(p, Math.min(i, 8) * 50)).join("")
            : `<div class="empty-state"><h3>No products match those filters</h3><p>Try a different search term, category or availability.</p><button class="btn btn-outline btn-sm" type="button" id="fClear2" style="margin-top:14px;">Clear all filters</button></div>`}
        </div>
      </div>
    </div>
  </section>`;
}

function bindCatalog() {
  const rerender = () => renderRoute(false);
  $("#fSearch")?.addEventListener("input", (e) => { catalog.q = e.target.value; rerender(); });
  $("#fSub")?.addEventListener("change", (e) => { catalog.sub = e.target.value; rerender(); });
  $("#fAvail")?.addEventListener("change", (e) => { catalog.avail = e.target.value; rerender(); });
  $("#fFeatured")?.addEventListener("change", (e) => { catalog.featured = e.target.checked; rerender(); });
  $("#fSort")?.addEventListener("change", (e) => { catalog.sort = e.target.value; rerender(); });
  $$("#fCatList .cat-btn").forEach((b) => b.addEventListener("click", () => {
    catalog.cat = b.dataset.cat; catalog.sub = "All"; rerender();
  }));
  const clear = () => { Object.assign(catalog, { q: "", cat: "All", sub: "All", avail: "All", featured: false, sort: "name" }); rerender(); };
  $("#fClear")?.addEventListener("click", clear);
  $("#fClear2")?.addEventListener("click", clear);
  bindInquire($("#catalogGrid"));
  // Keep cursor/focus in the search box across re-renders
  const s = $("#fSearch");
  if (s && document.activeElement?.id === "fSearch") { /* focus handled below */ }
  if (s && catalog.q && document.querySelector("#fSearch") === s) {
    s.focus(); s.setSelectionRange(s.value.length, s.value.length);
  }
}

function ProductView(id) {
  const p = prodById(id);
  if (!p) return `<section class="section"><div class="container"><div class="empty-state"><h3>Product not found</h3><p>It may have been removed from the catalogue.</p><a class="btn btn-primary" href="#/products" style="margin-top:14px;">Back to Catalogue</a></div></div></section>`;
  const gallery = (p.images && p.images.length ? p.images : [catByName(p.category)?.image || ""]);
  const related = state.products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 3);
  const specs = Object.entries(p.specs || {});
  return `
  <section class="section" style="padding-top:34px">
    <div class="container">
      <p class="crumbs" style="color:var(--muted)"><a href="#/">Home</a> · <a href="#/products">Products</a> · <a href="#/products?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a> · ${esc(p.sku)}</p>
      <div class="detail-grid">
        <div class="gallery">
          <div class="gallery-main">${imgTag(gallery[0], p.name, "", `id="galMain"`)}</div>
          ${gallery.length > 1 ? `<div class="gallery-thumbs">${gallery.map((g, i) => `<button type="button" class="thumb${i === 0 ? " active" : ""}" data-gal="${esc(g)}" aria-label="View image ${i + 1}">${imgTag(g, "")}</button>`).join("")}</div>` : ""}
        </div>
        <div class="detail-info">
          <p class="product-cat">${esc(p.category)} · ${esc(p.subcategory || "")}</p>
          <h1>${esc(p.name)}</h1>
          <div class="detail-meta">
            <span>SKU <b>${esc(p.sku || "—")}</b></span>
            <span>Availability <b>${esc(p.availability)}</b></span>
            <span>Added <b>${fmtDate(p.createdAt)}</b></span>
            ${p.featured ? `<span style="color:var(--accent-dark); font-weight:600">★ Featured product</span>` : ""}
          </div>
          <p class="detail-desc">${esc(p.description || "")}</p>
          ${specs.length ? `<h3 class="sub-head">Specifications</h3>
          <table class="spec-table">${specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>` : ""}
          ${(p.features || []).length ? `<h3 class="sub-head">Features &amp; Benefits</h3><ul class="check-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          ${(p.applications || []).length ? `<h3 class="sub-head">Applications</h3><ul class="check-list">${p.applications.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          ${(p.tags || []).length ? `<div class="tag-row" style="margin-top:18px">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
          <div class="detail-ctas">
            <button class="btn btn-accent" type="button" data-inquire="${esc(p.id)}">Request Quotation ↗</button>
            <a class="btn btn-outline" href="#/products?cat=${encodeURIComponent(p.category)}">More in ${esc(p.category)}</a>
          </div>
        </div>
      </div>
      ${related.length ? `<h2 style="font-size:24px; color:var(--primary-dark); margin:52px 0 18px;">Related Products</h2>
      <div class="grid grid-products">${related.map((r, i) => productCard(r, i * 60)).join("")}</div>` : ""}
    </div>
  </section>`;
}

function bindProductView() {
  $$("[data-gal]").forEach((t) => t.addEventListener("click", () => {
    const main = $("#galMain");
    if (!main) return;
    main.style.opacity = 0;
    setTimeout(() => {
      main.src = t.dataset.gal;
      main.onerror = () => { main.onerror = null; main.src = artFallback(main.alt); };
      main.onload = () => { main.style.opacity = 1; };
      setTimeout(() => { main.style.opacity = 1; }, 220);
    }, 130);
    $$("[data-gal]").forEach((x) => x.classList.toggle("active", x === t));
  }));
  bindInquire(view);
}

function CategoriesView() {
  return `
  <section class="page-hero"><div class="container">
    <p class="crumbs"><a href="#/">Home</a> · Categories</p>
    <h1 class="page-title" style="color:#fff">Product Categories</h1>
    <p>Six departments covering the equipment a plant, warehouse or site needs every week.</p>
  </div></section>
  <section class="section"><div class="container">
    <div class="grid grid-cats">
      ${state.categories.map((c, i) => {
        const items = state.products.filter((p) => p.category === c.name);
        return `
        <article class="cat-card reveal" style="transition-delay:${i * 40}ms">
          ${imgTag(c.image, c.name)}
          <div class="cat-body">
            <h3>${esc(c.name)}</h3>
            <p>${esc(c.description || "")}</p>
            <div class="tag-row">${(c.subcategories || []).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
            <span class="cat-meta"><span>${items.length} products</span><a href="#/products?cat=${encodeURIComponent(c.name)}">Browse ↗</a></span>
          </div>
        </article>`;
      }).join("")}
    </div>
  </div></section>`;
}

function IndustriesView() {
  return `
  <section class="page-hero"><div class="container">
    <p class="crumbs"><a href="#/">Home</a> · Industries</p>
    <h1 class="page-title" style="color:#fff">Industries We Serve</h1>
    <p>Specification-matched supply for the sectors that keep Indian industry running.</p>
  </div></section>
  <section class="section"><div class="container">
    <div class="grid grid-3">
      ${industries.map((ind) => `<article class="info-card reveal"><span class="card-dot" aria-hidden="true"></span><h3>${esc(ind.title)}</h3><p>${esc(ind.text)}</p>
        <p style="margin-top:14px;"><a class="btn btn-outline btn-sm" href="#/contact">Discuss your requirement ↗</a></p></article>`).join("")}
    </div>
  </div></section>`;
}

function AboutView() {
  const s = state.settings;
  return `
  <section class="page-hero"><div class="container">
    <p class="crumbs"><a href="#/">Home</a> · About Us</p>
    <h1 class="page-title" style="color:#fff">About ${esc(s.companyFull)}</h1>
    <p>${esc(s.tagline)} — serving Indian industry since 2009.</p>
  </div></section>
  <section class="section"><div class="container">
    <div class="detail-grid">
      <div>
        <span class="eyebrow">Our Story</span>
        <h2 style="font-size:30px; color:var(--primary-dark); margin-bottom:16px;">Engineering Background, Distribution Discipline</h2>
        <p style="color:var(--muted); margin-bottom:14px;">${esc(s.companyFull)} began as a two-person tooling desk in Pune's Bhosari industrial belt. Fifteen years later we run six departments — power tools, material handling, safety, packaging, electricals and measuring instruments — from a 40,000 sq.ft. warehouse floor.</p>
        <p style="color:var(--muted); margin-bottom:14px;">What has not changed is the working method: every enquiry is checked against drawings and standards by an engineer before quotation, every dispatch carries GST documentation, and every product we catalogue must earn its place through field reliability — not just a price list.</p>
        <p style="color:var(--muted);">Today we serve 2,400+ B2B customers across 28 states, from single-workshop fabricators to multi-plant FMCG groups.</p>
        <div style="margin-top:24px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-accent" href="#/products">Browse the Catalogue</a>
          <a class="btn btn-outline" href="#/contact">Contact the Team</a>
        </div>
      </div>
      <div class="grid" style="gap:16px;">
        ${[
          ["Quality Certified", "Fabricated and sourced strictly to IS / IEC / EN guidelines using graded materials, with certificates on file."],
          ["Rapid Dispatch", "48-hour ex-stock dispatch from Pune with tracked pan-India freight partners."],
          ["Specification Support", "Engineers review BOQs and drawings before quoting, preventing wrong-model surprises at site."],
          ["Pan-India Network", "Delivery into 28 states with regional spares and service coordination."]
        ].map(([t, d]) => `<article class="info-card reveal"><span class="card-dot" aria-hidden="true"></span><h3>${t}</h3><p>${d}</p></article>`).join("")}
      </div>
    </div>
  </div></section>`;
}

function inquiryFormHTML(prefix, productValue = "") {
  const opts = `<option value="">General inquiry</option>` + state.products
    .map((p) => `<option value="${esc(p.id)}" ${p.id === productValue ? "selected" : ""}>${esc(p.name)} (${esc(p.sku || "")})</option>`).join("");
  return `
  <div class="field"><label for="${prefix}Name">Full name *</label>
    <input id="${prefix}Name" autocomplete="name" placeholder="e.g. Priya Sharma">
    <p class="field-error">Please enter your name.</p></div>
  <div class="field"><label for="${prefix}Company">Company name</label>
    <input id="${prefix}Company" autocomplete="organization" placeholder="e.g. Acme Fabricators Pvt. Ltd."></div>
  <div class="form-grid-2">
    <div class="field"><label for="${prefix}Email">Email *</label>
      <input id="${prefix}Email" type="email" autocomplete="email" placeholder="name@company.in">
      <p class="field-error">Please enter a valid email address.</p></div>
    <div class="field"><label for="${prefix}Phone">Phone</label>
      <input id="${prefix}Phone" type="tel" autocomplete="tel" placeholder="+91 …"></div>
  </div>
  <div class="field"><label for="${prefix}Product">Product of interest</label>
    <select id="${prefix}Product">${opts}</select></div>
  <div class="field"><label for="${prefix}Message">Inquiry details *</label>
    <textarea id="${prefix}Message" rows="4" placeholder="Product, quantity, delivery city, timeline…"></textarea>
    <p class="field-error">Please add a few details (at least 8 characters).</p></div>
  <button class="btn btn-accent" type="submit" style="width:100%">Submit Inquiry</button>
  <div class="success-box" id="${prefix}Success" hidden role="status">
    <h4>✓ Inquiry received</h4>
    <p>Reference <strong class="success-ref"></strong>. This is a frontend demonstration — your inquiry is saved in this browser (Admin → Inquiries) and no email was sent.</p>
  </div>`;
}

function submitInquiry(prefix, form) {
  const nameEl = $(`#${prefix}Name`, form), emailEl = $(`#${prefix}Email`, form), msgEl = $(`#${prefix}Message`, form);
  const ok = [
    markInvalid(nameEl, !nameEl.value.trim()),
    markInvalid(emailEl, !emailOk(emailEl.value.trim())),
    markInvalid(msgEl, msgEl.value.trim().length < 8)
  ].every(Boolean);
  if (!ok) { toast("Please complete the highlighted fields."); return null; }
  const prodId = $(`#${prefix}Product`, form)?.value || "";
  const prod = prodById(prodId);
  const ref = `INQ-${3100 + state.inquiries.length + 1}`;
  state.inquiries.unshift({
    id: ref,
    name: nameEl.value.trim(),
    company: $(`#${prefix}Company`, form).value.trim(),
    email: emailEl.value.trim(),
    phone: $(`#${prefix}Phone`, form).value.trim(),
    product: prod ? prod.name : "General inquiry",
    message: msgEl.value.trim(),
    date: today(), status: "New"
  });
  save("inquiries", state.inquiries);
  const box = $(`#${prefix}Success`, form);
  if (box) { box.querySelector(".success-ref").textContent = ref; box.hidden = false; }
  toast(`Inquiry ${ref} saved (demo).`);
  return ref;
}

function openInquiry(productId = "") {
  const p = productId ? prodById(productId) : null;
  $("#modalRoot").innerHTML = `
    <div class="modal-overlay open" id="inquiryOverlay">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="inqTitle">
        <button class="modal-close" type="button" id="inqClose" aria-label="Close">×</button>
        <h3 id="inqTitle">Request a Quotation</h3>
        <p class="sub">${p ? `Regarding <strong>${esc(p.name)}</strong> (${esc(p.sku || "")})` : "Tell us what you need — we reply within one business day."}</p>
        <form id="inquiryModalForm" novalidate>${inquiryFormHTML("m", p ? p.id : "")}</form>
        <p class="sub" style="margin:12px 0 0; font-size:12px;">Frontend demo: submissions are stored only in this browser.</p>
      </div>
    </div>`;
  document.body.style.overflow = "hidden";
  const close = () => { $("#modalRoot").innerHTML = ""; document.body.style.overflow = ""; };
  $("#inqClose").addEventListener("click", close);
  $("#inquiryOverlay").addEventListener("click", (e) => { if (e.target.id === "inquiryOverlay") close(); });
  if (p) $("#mMessage").value = `Please quote specifications, pricing and lead time for: ${p.name} (${p.sku || ""}).`;
  $("#inquiryModalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ref = submitInquiry("m", e.target);
    if (ref) e.target.reset();
  });
  $("#mName")?.focus();
}

function ContactView() {
  const s = state.settings;
  return `
  <section class="page-hero"><div class="container">
    <p class="crumbs"><a href="#/">Home</a> · Contact</p>
    <h1 class="page-title" style="color:#fff">Contact &amp; Quotations</h1>
    <p>Share your requirement and a sales engineer will confirm specification, pricing and lead time.</p>
  </div></section>
  <section class="section"><div class="container">
    <div class="contact-layout">
      <div class="quote-card reveal">
        <h3>${esc(s.companyFull)}</h3>
        <p><strong>Head office</strong><br>${esc(s.address)}</p>
        <p><strong>Email</strong><br><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></p>
        <p><strong>Phone / WhatsApp</strong><br><a href="tel:+${esc(s.phoneIntl)}">${esc(s.phone)}</a></p>
        <p><strong>Business hours</strong><br>${esc(s.hours)}</p>
        <p style="margin-top:16px; color:#9db6cf; font-size:13px;">For BOQ-based quotes, mention item descriptions, quantities and delivery city in your message.</p>
      </div>
      <form class="form-card reveal" id="pageInquiryForm" novalidate>
        <h3 style="font-size:20px; color:var(--primary-dark); margin-bottom:18px;">Send an Inquiry</h3>
        ${inquiryFormHTML("pg")}
      </form>
    </div>
  </div></section>`;
}

function bindContact() {
  $("#pageInquiryForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ref = submitInquiry("pg", e.target);
    if (ref) e.target.reset();
  });
}

function PrivacyView() {
  const s = state.settings;
  return `
  <section class="page-hero"><div class="container">
    <p class="crumbs"><a href="#/">Home</a> · Privacy</p>
    <h1 class="page-title" style="color:#fff">Privacy Policy</h1>
    <p>How ${esc(s.companyFull)} handles information submitted through this website.</p>
  </div></section>
  <section class="section"><div class="container" style="max-width:820px">
    <div style="display:grid; gap:26px; color:var(--muted)">
      <div><h3 style="color:var(--primary-dark); margin-bottom:6px;">Information we collect</h3><p>When you submit an inquiry we collect your name, company, email, phone, the product you asked about and your message. This demonstration website stores inquiries only in your own browser (localStorage) and transmits nothing to a server.</p></div>
      <div><h3 style="color:var(--primary-dark); margin-bottom:6px;">How we use it</h3><p>To respond to inquiries, prepare quotations and manage project correspondence. We do not sell personal information. In a live deployment, data would be processed under your purchase terms and applicable Indian data-protection law.</p></div>
      <div><h3 style="color:var(--primary-dark); margin-bottom:6px;">Local storage &amp; preferences</h3><p>Catalogue data, theme and appearance preferences are stored locally on your device so the demonstration works across refreshes. Clear them anytime via browser settings, or use “Reset demo data” in the admin area.</p></div>
      <div><h3 style="color:var(--primary-dark); margin-bottom:6px;">Your choices</h3><p>To correct or delete your inquiry details, email <a href="mailto:${esc(s.email)}" style="color:var(--primary); font-weight:600;">${esc(s.email)}</a>. Because this demo keeps data on your device, clearing browser site data removes it immediately.</p></div>
    </div>
  </div></section>`;
}

/* ---------------- router ---------------- */
const routes = [
  { match: (r) => r === "" || r === "/", name: "home", title: "Meridian Industrial Supplies | Industrial Tools & Equipment Catalog — India", desc: "Power tools, material handling, safety PPE, packaging, industrial electricals and measuring instruments delivered across India." },
  { match: (r) => r === "products", name: "products", title: "Product Catalogue | Meridian Industrial Supplies", desc: "Browse tools, handling equipment, PPE, packaging, electricals and instruments with live availability." },
  { match: (r) => r.startsWith("product/"), name: "product", title: "Product | Meridian Industrial Supplies" },
  { match: (r) => r === "categories", name: "categories", title: "Product Categories | Meridian Industrial Supplies", desc: "Six departments: power tools, material handling, safety, packaging, electricals and measuring instruments." },
  { match: (r) => r === "industries", name: "industries", title: "Industries We Serve | Meridian Industrial Supplies" },
  { match: (r) => r === "about", name: "about", title: "About Us | Meridian Industrial Supplies" },
  { match: (r) => r === "contact", name: "contact", title: "Contact & Quotations | Meridian Industrial Supplies" },
  { match: (r) => r === "privacy", name: "privacy", title: "Privacy Policy | Meridian Industrial Supplies" }
];

let revealObserver = null;
function initReveals() {
  revealObserver?.disconnect();
  const targets = $$(".reveal");
  if (!targets.length) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { targets.forEach((t) => t.classList.add("in")); return; }
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
  }, { threshold: 0.12 });
  targets.forEach((t) => revealObserver.observe(t));
}

function animateCounters() {
  // Calm by design: numbers appear instantly, no count-up motion.
  $$("[data-count]").forEach((el) => {
    el.textContent = (Number(el.dataset.target) || 0).toLocaleString("en-IN");
  });
}

function parseHash() {
  const raw = (location.hash || "#/").replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  return { route: path || "", params: new URLSearchParams(query || "") };
}

let meshStop = null;
function stopMesh() { meshStop?.(); meshStop = null; }

function renderRoute(scrollTop = true) {
  stopMesh();
  const { route, params } = parseHash();
  const modalRoot = $("#modalRoot");
  if (modalRoot) modalRoot.innerHTML = "";
  if ($("#adminRoot")?.hidden && route !== "admin") document.body.style.overflow = "";
  if (route === "admin") return; // admin overlay owns this route (admin.js)
  const match = routes.find((r) => r.match(route));
  const name = match?.name || "home";
  $$(".main-nav [data-nav]").forEach((a) => a.classList.toggle("active",
    a.dataset.nav === name || (name === "product" && a.dataset.nav === "products")));

  if (name === "home") {
    view.innerHTML = HomeView(); setMeta(match.title, match.desc); bindInquire(view); bindHomeCatalog();
    const mc = $("#meshCanvas");
    if (mc) meshStop = initMesh(mc);
  }
  else if (name === "products") {
    view.innerHTML = ProductsView(params);
    setMeta(match.title, match.desc);
    bindCatalog();
  }
  else if (name === "product") {
    const id = decodeURIComponent(route.slice("product/".length));
    view.innerHTML = ProductView(id);
    const p = prodById(id);
    setMeta(p ? `${p.name} (${p.sku || ""}) | Meridian Industrial Supplies` : match.title,
      p ? `${p.name} — ${p.category}. ${String(p.description || "").slice(0, 130)}` : undefined);
    bindProductView();
  }
  else if (name === "categories") { view.innerHTML = CategoriesView(); setMeta(match.title, match.desc); }
  else if (name === "industries") { view.innerHTML = IndustriesView(); setMeta(match.title, match.desc); }
  else if (name === "about") { view.innerHTML = AboutView(); setMeta(match.title, match.desc); }
  else if (name === "contact") { view.innerHTML = ContactView(); setMeta(match.title, match.desc); bindContact(); }
  else if (name === "privacy") { view.innerHTML = PrivacyView(); setMeta(match.title, match.desc); }

  view.classList.remove("view-enter"); void view.offsetWidth; view.classList.add("view-enter");
  if (scrollTop) window.scrollTo({ top: 0, behavior: "auto" });
  initReveals();
  animateCounters();
}

/* ---------------- boot ---------------- */
applyAppearance();
applyChrome();
renderRoute(false);
window.addEventListener("hashchange", () => {
  const modalRoot = $("#modalRoot");
  if (modalRoot) modalRoot.innerHTML = ""; // never carry an open modal across routes
  if (parseHash().route === "admin") return; // admin handled by admin.js listener
  renderRoute(true);
});

$("#navToggle").addEventListener("click", () => {
  const nav = $("#mainNav");
  const open = nav.classList.toggle("open");
  $("#navToggle").setAttribute("aria-expanded", String(open));
});
$$("#mainNav a").forEach((a) => a.addEventListener("click", () => {
  $("#mainNav").classList.remove("open");
  $("#navToggle").setAttribute("aria-expanded", "false");
}));
window.addEventListener("scroll", () => {
  $("#siteHeader").classList.toggle("scrolled", window.scrollY > 8);
}, { passive: true });

// Admin is lazily wired; it shares this state object and calls back here.
import("./admin.js").then((m) => {
  m.initAdmin({
    getState: () => state,
    onDataChanged: () => { applyAppearance(); applyChrome(); renderRoute(false); },    
    onReset: () => { state = resetDemo(); applyAppearance(); applyChrome(); renderRoute(false); },
    openInquiry
  });
}).catch((e) => console.error("Admin module failed to load:", e));