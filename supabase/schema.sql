-- Run this in Supabase Dashboard → SQL Editor → New query.
-- Sets up tables, RLS policies, storage bucket, and admin allowlist.

-- ============================================================================
-- 1. Admin allowlist
-- ============================================================================
create table if not exists public.admin_emails (
  email text primary key,
  added_at timestamptz default now()
);

-- ⚠️ Edit this email before running, or update it later via:
--      delete from public.admin_emails;
--      insert into public.admin_emails (email) values ('your-email@example.com');
insert into public.admin_emails (email) values ('your-email@example.com')
  on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_emails ae
    where lower(ae.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ============================================================================
-- 2. profile (single row, id = 'main')
-- ============================================================================
create table if not exists public.profile (
  id text primary key,
  name text not null default 'Your Name',
  role text not null default '',
  hero_image text not null default '',
  location_tag text not null default '',
  socials jsonb not null default '[]'::jsonb,
  footer_left text not null default '',
  footer_center text not null default '',
  footer_right text not null default '',
  ga_id text not null default '',
  layout text not null default 'list' check (layout in ('list', 'pills')),
  updated_at timestamptz not null default now()
);

insert into public.profile (id, name, role, hero_image, location_tag, socials, footer_left, footer_center, footer_right, layout)
values (
  'main',
  'Your Name',
  'Designer · Engineer · Wanderer',
  'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=1200&q=80',
  'CHENNAI — 22:47',
  '[
    {"id":"s1","kind":"instagram","url":"https://instagram.com/"},
    {"id":"s2","kind":"twitter","url":"https://twitter.com/"},
    {"id":"s3","kind":"github","url":"https://github.com/"},
    {"id":"s4","kind":"linkedin","url":"https://linkedin.com/"},
    {"id":"s5","kind":"mail","url":"mailto:hello@example.com"}
  ]'::jsonb,
  '© 2026', 'v3.0', 'CHENNAI',
  'list'
) on conflict (id) do nothing;

alter table public.profile enable row level security;

drop policy if exists "profile_read_all" on public.profile;
create policy "profile_read_all" on public.profile for select using (true);

drop policy if exists "profile_write_admin" on public.profile;
create policy "profile_write_admin" on public.profile
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 3. links
-- ============================================================================
create table if not exists public.links (
  id text primary key,
  title text not null,
  url text not null,
  enabled boolean not null default true,
  featured boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.links (id, title, url, enabled, featured, position) values
  ('l1', 'Selected works', 'https://example.com/work', true, true, 0),
  ('l2', 'Field notes', 'https://example.com/notes', true, false, 1),
  ('l3', 'Photography', 'https://example.com/photos', true, false, 2),
  ('l4', 'Currently reading', 'https://example.com/reading', true, false, 3),
  ('l5', 'Get in touch', 'mailto:hello@example.com', true, false, 4)
on conflict (id) do nothing;

alter table public.links enable row level security;

drop policy if exists "links_read_enabled" on public.links;
create policy "links_read_enabled" on public.links for select using (true);

drop policy if exists "links_write_admin" on public.links;
create policy "links_write_admin" on public.links
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 4. clicks
-- ============================================================================
create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  link_id text not null,
  ts timestamptz not null default now(),
  ua text,
  ref text
);

create index if not exists clicks_ts_idx on public.clicks (ts desc);
create index if not exists clicks_link_id_idx on public.clicks (link_id);

alter table public.clicks enable row level security;

drop policy if exists "clicks_insert_anon" on public.clicks;
create policy "clicks_insert_anon" on public.clicks for insert with check (true);

drop policy if exists "clicks_read_admin" on public.clicks;
create policy "clicks_read_admin" on public.clicks for select using (public.is_admin());

-- ============================================================================
-- 5. Storage bucket for hero images
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('hero', 'hero', true)
on conflict (id) do nothing;

drop policy if exists "hero_read_all" on storage.objects;
create policy "hero_read_all" on storage.objects
  for select using (bucket_id = 'hero');

drop policy if exists "hero_write_admin" on storage.objects;
create policy "hero_write_admin" on storage.objects
  for insert with check (bucket_id = 'hero' and public.is_admin());

drop policy if exists "hero_update_admin" on storage.objects;
create policy "hero_update_admin" on storage.objects
  for update using (bucket_id = 'hero' and public.is_admin())
  with check (bucket_id = 'hero' and public.is_admin());

drop policy if exists "hero_delete_admin" on storage.objects;
create policy "hero_delete_admin" on storage.objects
  for delete using (bucket_id = 'hero' and public.is_admin());
