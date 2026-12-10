// ---------------------------------------------------------------------------
// Data layer — the ONLY place that talks to localStorage.
// UI code works on the in-memory `state` object; every mutation calls
// save() so changes survive refreshes. To connect a real backend later,
// replace these functions with API calls and keep the same signatures.
// ---------------------------------------------------------------------------
import {
  seedCategories, seedProducts, seedInquiries,
  seedSettings, seedHomepage, seedAppearance
} from "./data.js";

const PREFIX = "meridian-v7-";
const KEYS = ["products", "categories", "inquiries", "settings", "homepage", "appearance"];

const clone = (v) => JSON.parse(JSON.stringify(v));
const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : clone(fallback);
  } catch {
    return clone(fallback);
  }
};

export function save(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage full/unavailable: demo continues in-memory */ }
}
export function saveAll(state) { KEYS.forEach((k) => save(k, state[k])); }

export function loadState() {
  const state = {
    products: read("products", seedProducts),
    categories: read("categories", seedCategories),
    inquiries: read("inquiries", seedInquiries),
    settings: { ...clone(seedSettings), ...read("settings", seedSettings) },
    homepage: { ...clone(seedHomepage), ...read("homepage", seedHomepage) },
    appearance: { ...clone(seedAppearance), ...read("appearance", seedAppearance) }
  };
  // Keep category list in step with products (never show a product whose
  // category disappeared).
  const known = new Set(state.categories.map((c) => c.name));
  state.products.forEach((p) => {
    if (p.category && !known.has(p.category)) {
      state.categories.push({
        id: `cat-${p.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name: p.category, description: "", image: "",
        subcategories: p.subcategory ? [p.subcategory] : []
      });
      known.add(p.category);
    }
  });
  // First visit: persist the seed immediately so localStorage always holds
  // the full demo state (and Reset returns to exactly this).
  try {
    if (KEYS.some((k) => !localStorage.getItem(PREFIX + k))) saveAll(state);
  } catch { /* storage unavailable: demo continues in-memory */ }
  return state;
}

export function resetDemo() {
  KEYS.forEach((k) => { try { localStorage.removeItem(PREFIX + k); } catch { /* noop */ } });
  return loadState();
}

export const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
export const today = () => new Date().toISOString().slice(0, 10);
