// Supabase layer for Apex Pipes (separate apex_* tables — does not touch
// any other project's tables). Loaded lazily via CDN only when configured
// in js/config.js; every function falls back gracefully so the demo keeps
// working with localStorage when Supabase is unreachable or not yet set up.
// Required SQL: see supabase/schema.sql (run once in the Supabase SQL Editor).

let clientPromise = null;

export function sbConfig() {
  const c = window.APP_CONFIG || {};
  const url = (c.supabaseUrl || "").trim();
  const key = (c.supabaseAnonKey || "").trim();
  return url && key ? { url, key } : null;
}

async function client() {
  const cfg = sbConfig();
  if (!cfg) return null;
  if (!clientPromise) {
    clientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")
      .then((m) => m.createClient(cfg.url, cfg.key));
  }
  return clientPromise;
}

const slug = (s) => "cat-" + String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------------- auth ---------------- */
export async function sbSignIn(email, password) {
  const sb = await client();
  if (!sb) return { ok: false, error: "Supabase is not configured." };
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message };
  const { data: admin } = await sb
    .from("apex_admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await sb.auth.signOut();
    return { ok: false, error: "This account is not an Apex Pipes admin." };
  }
  return { ok: true };
}

// Clears any saved Supabase session locally (no network call). Used when
// Admin is opened/closed so the password is asked and verified with
// Supabase on every Admin visit — never silently reused from storage.
export async function sbClearSession() {
  const sb = await client();
  if (!sb) return;
  try { await sb.auth.signOut({ scope: "local" }); } catch { /* noop */ }
}

export async function sbSignOut() {
  const sb = await client();
  if (!sb) return;
  try { await sb.auth.signOut(); } catch { await sbClearSession(); }
}

/* ---------------- catalogue ---------------- */
export async function sbLoadCatalog() {
  try {
    const sb = await client();
    if (!sb) return null;
    const [p, c] = await Promise.all([
      sb.from("apex_products").select("data,sort_order").order("sort_order"),
      sb.from("apex_categories").select("name,sort_order").order("sort_order")
    ]);
    if (p.error || c.error) {
      console.warn("[supabase] catalog load fallback to local data:", (p.error || c.error).message);
      return null;
    }
    return {
      products: (p.data || []).map((r) => r.data).filter(Boolean),
      categories: (c.data || []).map((r) => r.name).filter(Boolean)
    };
  } catch (e) {
    console.warn("[supabase] unavailable, using local data:", e.message);
    return null;
  }
}

export async function sbSaveCatalog(products, categories) {
  try {
    const sb = await client();
    if (!sb) return;
    const pRows = products.map((p, i) => ({ id: p.id, data: p, sort_order: i }));
    if (pRows.length) {
      const { error } = await sb.from("apex_products").upsert(pRows);
      if (error) throw error;
    }
    const cRows = categories.map((name, i) => ({ id: slug(name), name, sort_order: i }));
    if (cRows.length) {
      const { error } = await sb.from("apex_categories").upsert(cRows, { onConflict: "id" });
      if (error) throw error;
    }
    const { data: existingP } = await sb.from("apex_products").select("id");
    const keepP = new Set(products.map((p) => p.id));
    const staleP = (existingP || []).filter((r) => !keepP.has(r.id)).map((r) => r.id);
    if (staleP.length) await sb.from("apex_products").delete().in("id", staleP);
    const { data: existingC } = await sb.from("apex_categories").select("id");
    const keepC = new Set(cRows.map((r) => r.id));
    const staleC = (existingC || []).filter((r) => !keepC.has(r.id)).map((r) => r.id);
    if (staleC.length) await sb.from("apex_categories").delete().in("id", staleC);
  } catch (e) {
    console.warn("[supabase] save failed (kept locally):", e.message);
  }
}

/* ---------------- enquiries ---------------- */
export async function sbInsertEnquiry(enquiry) {
  try {
    const sb = await client();
    if (!sb) return;
    await sb.from("apex_enquiries").insert({ id: enquiry.id, data: enquiry });
  } catch (e) {
    console.warn("[supabase] enquiry sync failed:", e.message);
  }
}

export async function sbLoadEnquiries() {
  try {
    const sb = await client();
    if (!sb) return null;
    const { data, error } = await sb.from("apex_enquiries").select("data").order("created_at", { ascending: false });
    if (error) { console.warn("[supabase] enquiries load fallback:", error.message); return null; }
    return (data || []).map((r) => r.data).filter(Boolean);
  } catch (e) {
    console.warn("[supabase] enquiries unavailable:", e.message);
    return null;
  }
}

export async function sbDeleteEnquiry(id) {
  try {
    const sb = await client();
    if (!sb) return;
    await sb.from("apex_enquiries").delete().eq("id", id);
  } catch (e) {
    console.warn("[supabase] enquiry delete failed:", e.message);
  }
}
