// Shared UI helpers: escaping, toasts, confirm dialog, image fallbacks.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Branded SVG artwork used whenever a product/category photo fails to load. */
export function artFallback(label = "Meridian") {
  const initials = label.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "M";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='640' viewBox='0 0 900 640'>
    <rect width='900' height='640' fill='#14406b'/>
    <rect x='0' y='470' width='900' height='170' fill='#0e2a47'/>
    <circle cx='450' cy='290' r='105' fill='none' stroke='#d97706' stroke-width='4'/>
    <text x='450' y='322' font-family='Arial, sans-serif' font-size='88' font-weight='700' fill='#ffffff' text-anchor='middle'>${initials}</text>
    <text x='450' y='575' font-family='Arial, sans-serif' font-size='30' letter-spacing='6' fill='#9db6cf' text-anchor='middle'>MERIDIAN INDUSTRIAL</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const imgTag = (src, alt, cls = "", extra = "") =>
  `<img src="${esc(src || artFallback(alt))}" alt="${esc(alt)}" class="${cls}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=window.__artFallback('${esc(alt)}')" ${extra}>`;

// Inline onerror handlers need a global; app.js installs it.
window.__artFallback = (label) => artFallback(label || "Meridian");

let toastTimer = null;
export function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
}

let confirmResolve = null;
export function openConfirm(title, message, okLabel = "Confirm") {
  return new Promise((resolve) => {
    confirmResolve = resolve;
    const root = $("#modalRoot");
    root.innerHTML = `
      <div class="modal-overlay open" id="confirmOverlay">
        <div class="modal" role="alertdialog" aria-labelledby="confirmTitle">
          <h3 id="confirmTitle">${esc(title)}</h3>
          <p class="sub">${esc(message)}</p>
          <div class="modal-actions">
            <button class="btn btn-outline" id="confirmCancel" type="button">Cancel</button>
            <button class="btn btn-accent" id="confirmOk" type="button">${esc(okLabel)}</button>
          </div>
        </div>
      </div>`;
    const close = (v) => { root.innerHTML = ""; confirmResolve = null; resolve(v); };
    $("#confirmOk").addEventListener("click", () => close(true));
    $("#confirmCancel").addEventListener("click", () => close(false));
    $("#confirmOverlay").addEventListener("click", (e) => { if (e.target.id === "confirmOverlay") close(false); });
  });
}

export const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || "");

export function markInvalid(input, bad) {
  input?.closest(".field")?.classList.toggle("invalid", !!bad);
  return !bad;
}
