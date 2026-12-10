# Sample Catalogue — Meridian Industrial Supplies

A premium corporate product-catalogue website with a full admin dashboard, built as a **frontend-only demonstration** (no backend, no database, no API keys). All data — products, categories, inquiries, settings, homepage and appearance — persists in the browser via `localStorage` and survives refreshes. A **Reset demo data** action in admin restores the starter content.

## Run it

```powershell
npm start          # zero-install static server -> http://localhost:5174
```

Or with Vite (optional build tooling):

```powershell
npm install
npm run dev        # http://localhost:5174
npm run build      # production build in dist/
npm run preview    # preview the build
```

## Deploy to Render (fault-proof)

This project includes a `render.yaml` Blueprint — Render reads it automatically:

- **Build Command:** `npm ci` (installs from the committed `package-lock.json`; deterministically reproducible)
- **Start Command:** `node utils/serve.js` (zero-dependency static server; listens on Render's `$PORT`)

Manual setup (if not using the Blueprint): create a **Web Service**, set the same build/start commands above, runtime **Node**. No environment variables are required (`NODE_ENV=production` is set by the Blueprint).

Alternatively, deploy as a **Static Site** after a Vite build:
Build Command `npm ci && npm run build`, Publish Directory `dist`.

> Why zero-build? The runtime server needs no compilation, so there is no build step that can fail. `vite` is listed under `dependencies` (not `devDependencies`) so `npm ci` installs it even with `NODE_ENV=production`, keeping `npm run build` working everywhere too. Verified from a clean checkout: `npm ci` ✓, `npm run build` ✓, zero-build serve ✓, Vite preview ✓.

> Plain `npm start` needs no install and no network — open the URL above. ES modules require serving over HTTP (don't open `index.html` via `file://`).

## Demo admin

Open **Admin** in the header (or `#/admin`):

- **Email:** `admin@meridian.example` · **Password:** `demo123`
- Clearly a demonstration gate — frontend access control is **not secure**; it exists to show the management experience.

## What's inside

**Public site** (`js/app.js`, hash-routed views)
- Home: hero, animated stats band, six category departments, featured / popular / latest products, why-choose-us, industries, testimonials, quotation CTA
- Catalogue: search by name/SKU/tag, category + subcategory filters with counts, availability filter, featured-only toggle, sorting (name / newest / featured), clear filters, skeleton + empty states
- Product pages (`#/product/:id`): gallery with thumbnails, SKU, availability, specs table, features, applications, tags, related products, inquiry CTA — one reusable template, no per-product files
- Pages: Categories, Industries, About, Contact (validated inquiry form + demo confirmation), Privacy
- SEO: per-route titles/meta descriptions, Open Graph, JSON-LD, semantic landmarks, `public/robots.txt` + `sitemap.xml`

**Admin dashboard** (`js/admin.js`, separate sidebar layout at `#/admin`)
- Overview: live stat cards, category-distribution bars, recent products & inquiries, quick actions
- Products: search/filter table, add/edit form (SKU with uniqueness check, specs, features, applications, tags, gallery, image upload), duplicate, delete with confirmation, featured & availability toggles
- Categories: CRUD with descriptions, subcategories, images and live product counts
- Inquiries: search, status filter, New → In Progress → Completed workflow
- Homepage: hero copy/image/CTA, statistics editor, section visibility toggles
- Company Settings + Appearance: brand colours, typography, admin light/dark theme — all applied live

## Architecture

```
index.html          shell: header/footer, SEO head, mount points
css/styles.css      design system (navy / warm off-white / amber accent)
js/data.js          fictional seed catalogue (18 products, 6 categories)
js/store.js         data layer — the only localStorage touchpoint
js/ui.js            shared helpers (escaping, toasts, confirm, fallbacks)
js/app.js           public SPA: router + all public views
js/admin.js         admin dashboard overlay app
utils/serve.js      zero-dependency static server for `npm start`
```

The data layer (`loadState`, `save`, `saveAll`, `resetDemo`) is isolated so a real backend can replace `localStorage` later without touching the UI. Product/category imagery uses Unsplash photography with branded SVG fallbacks if a photo fails to load.
