-- ===========================================================================
-- Apex Pipes — Supabase schema (NEW tables only; does not touch any other
-- project's tables, e.g. Hdpeduct).
--
-- HOW TO RUN (one time):
--   1. Open your Supabase project -> SQL Editor -> New query
--   2. Paste this whole file and click Run.
--   3. Authentication -> Users -> Add user (your admin email + password).
--   4. Copy that user's UUID and run:
--        insert into public.apex_admin_users (user_id)
--        values ('YOUR-USER-UUID');
--   5. Fill js/config.js with this project's URL + anon (publishable) key.
-- ===========================================================================

create table if not exists public.apex_products (
  id text primary key,
  data jsonb not null,
  sort_order int not null default 0
);

create table if not exists public.apex_categories (
  id text primary key,
  name text not null unique,
  sort_order int not null default 0
);

create table if not exists public.apex_enquiries (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.apex_admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.apex_products enable row level security;
alter table public.apex_categories enable row level security;
alter table public.apex_enquiries enable row level security;
alter table public.apex_admin_users enable row level security;

grant select, insert, update, delete on public.apex_products to anon, authenticated;
grant select, insert, update, delete on public.apex_categories to anon, authenticated;
grant select, insert, delete on public.apex_enquiries to anon, authenticated;
grant select on public.apex_admin_users to anon, authenticated;

-- Catalogues: anyone can read; only allowlisted admins can write.
create policy "apex_products public read"
  on public.apex_products for select
  using (true);
create policy "apex_products admin write"
  on public.apex_products for all
  using (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()));

create policy "apex_categories public read"
  on public.apex_categories for select
  using (true);
create policy "apex_categories admin write"
  on public.apex_categories for all
  using (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()));

-- Enquiries: anyone can submit; only admins can read/delete.
create policy "apex_enquiries public insert"
  on public.apex_enquiries for insert
  with check (true);
create policy "apex_enquiries admin read"
  on public.apex_enquiries for select
  using (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()));
create policy "apex_enquiries admin delete"
  on public.apex_enquiries for delete
  using (exists (select 1 from public.apex_admin_users a where a.user_id = auth.uid()));

-- Admin allowlist: a signed-in user can read their own row (used by the
-- frontend to verify admin access). Rows are added via SQL Editor only.
create policy "apex_admin_users self read"
  on public.apex_admin_users for select
  using (user_id = auth.uid());
