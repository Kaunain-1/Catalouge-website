# Apex Pipes — Simple Pipe Company Catalogue

A deliberately **simple** catalogue website for a pipe company: no frameworks, no build step, no animations library. One page, clear sections, easy for the client to understand and maintain.

## Run it

```powershell
npm start
# or: yarn install && yarn start
```

Then open http://localhost:5175

## Admin page

Click **Admin** in the top bar (or open `#/admin`):

- **Email:** `admin@apexpipes.example` · **Password:** `apex123` (frontend demo login — not secure; shown on the login screen)
- **Products tab:** search, add, edit and delete products (name, category, size, description, specifications, image URL)
- **Categories tab:** add, rename and delete classifications — new categories appear in the public filters immediately (a category with products can't be deleted)
- **Enquiries tab:** form submissions from the contact section, with delete
- **Reset demo data** (bottom of admin) restores the original starter products/categories

Admin changes save to the browser's localStorage and reflect on the public catalogue instantly.

## Editing products (code)

Starter products live in **`js/data.js`** — one entry per product:

```js
{
  id: "hdpe-110",
  name: "HDPE Pipe 110mm PN16",
  category: "HDPE Pipes",
  size: "110mm · PN16 · 6m length",
  description: "...",
  specs: { Material: "HDPE PE100", Size: "110 mm", ... },
  image: "https://…"   // optional — a branded placeholder is used if omitted
}
```

Add a category by adding its name to `CATEGORIES` and using it on products. Company phone/email/address are in the `COMPANY` object at the top of the same file. Refresh the page — that's it.

## Supabase (shared database)

The site can sync products, categories and enquiries to Supabase using **dedicated `apex_*` tables** — it never touches any other project's tables.

**One-time setup (about 2 minutes):**

1. Open your Supabase project → **SQL Editor** → paste all of [`supabase/schema.sql`](supabase/schema.sql) → **Run**
2. **Authentication → Users → Add user** — create your admin account (email + password)
3. In SQL Editor run: `insert into public.apex_admin_users (user_id) values ('YOUR-USER-UUID');` (UUID from step 2)
4. Confirm `js/config.js` contains your project URL + **anon (publishable)** key only — never a service_role secret

After that: admin login uses your real Supabase account (checked against `apex_admin_users`), catalogue edits sync to the database for every visitor, and enquiries are stored in `apex_enquiries`.

Admin login is verified live with Supabase Auth (email + password checked against `apex_admin_users`) every time Admin is opened — there is no demo/fallback login. If Supabase is unreachable, the login simply shows an error instead of letting anyone in.

## Deploy to Render

This project includes a `render.yaml` Blueprint (Yarn, zero-build):

- **Build Command:** `yarn install --frozen-lockfile`
- **Start Command:** `node utils/serve.js`

Or manually: New → **Web Service** → runtime Node, same commands. `yarn.lock` is committed and there is intentionally no `package-lock.json`, so Render shows no lockfile-mismatch warning.

## Pages & features

- Sticky header with call button · Hero with key points
- Category cards (click filters the product list)
- Product grid with **search** (name/size) + **category pills**, result count, empty state
- Product detail popup with specification table and *Enquire* action
- Why-choose-us (3 points), About, and a validated **enquiry form** (saved in the browser for this demo — wire it to an email/WhatsApp link or backend later)
- Simple footer with credit and short privacy note

## Files

```
index.html      page structure
css/style.css   all styling (one font, navy + orange)
js/data.js      products + company details  ← edit products here
js/app.js       rendering, search/filter, popup, enquiry form
utils/serve.js  zero-dependency server (npm start / Render)
```
