-- ============================================================================
-- CollegeConnect — V2 Upgrade SQL (Super Admin + Image Uploads + Notifications)
-- SAFE TO RUN: Does NOT delete your existing users, events, or chat messages!
-- ----------------------------------------------------------------------------
-- BEFORE CLICKING "RUN":
--   Replace the TWO emails in Section 1 below with:
--     1. Your own email (the Google/login email you use)
--     2. Your friend's email
--   Nobody else on earth can access the Super Admin panel, upload event images,
--   broadcast push notifications, or delete other users' posts!
-- ============================================================================

-- ── 1. Super Admin Allowlist (ONLY you & your 1 friend) ──
create table if not exists public.super_admins (
  email text primary key check (email = lower(email)),
  label text not null default 'Super Admin',
  created_at timestamptz not null default now()
);

alter table public.super_admins enable row level security;

-- Lock down the allowlist table itself so nobody else can read/modify it
drop policy if exists "Admins view own allowlist entry" on public.super_admins;
create policy "Admins view own allowlist entry"
  on public.super_admins for select
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- REPLACE THESE TWO EMAILS WITH YOUR EMAIL AND YOUR FRIEND'S EMAIL!
insert into public.super_admins (email, label) values
  ('your_email@gmail.com', 'Founder Super Admin'),
  ('friend_email@gmail.com', 'Co-Admin')
on conflict (email) do nothing;

-- Server-verified check: returns TRUE only when the signed-in JWT email is in super_admins
create or replace function public.is_super_admin()
returns boolean as $$
  select exists (
    select 1 from public.super_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$ language sql security definer stable;

grant execute on function public.is_super_admin() to anon, authenticated;

-- ── 2. Add Image URL & Official Badge Columns to Events ──
alter table public.events add column if not exists image_url text;
alter table public.events add column if not exists is_official boolean not null default false;

-- Allow Super Admins to update or delete ANY event
drop policy if exists "Authors or super admins delete events" on public.events;
create policy "Authors or super admins delete events"
  on public.events for delete
  using (auth.uid() = author_id or public.is_super_admin());

drop policy if exists "Super admins update events" on public.events;
create policy "Super admins update events"
  on public.events for update
  using (public.is_super_admin());

-- Allow Super Admins to moderate/delete ANY chat message
drop policy if exists "Authors or super admins delete chat" on public.chat_messages;
create policy "Authors or super admins delete chat"
  on public.chat_messages for delete
  using (auth.uid() = author_id or public.is_super_admin());

-- ── 3. Event Cover Images Storage Bucket (Admin-Only Upload) ──
insert into storage.buckets (id, name, public)
values ('event-images', 'event-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view event images" on storage.objects;
create policy "Public can view event images"
  on storage.objects for select
  using (bucket_id = 'event-images');

drop policy if exists "Only super admins upload event images" on storage.objects;
create policy "Only super admins upload event images"
  on storage.objects for insert
  with check (bucket_id = 'event-images' and public.is_super_admin());

drop policy if exists "Only super admins delete event images" on storage.objects;
create policy "Only super admins delete event images"
  on storage.objects for delete
  using (bucket_id = 'event-images' and public.is_super_admin());

-- ── 4. Real-Time Push Notifications Table (Admin-Only Broadcast) ──
create table if not exists public.notifications (
  id text primary key,
  campus_id text not null default 'all',
  title text not null check (char_length(title) between 2 and 100),
  body text not null check (char_length(body) between 2 and 280),
  priority text not null default 'normal' check (priority in ('normal', 'urgent', 'event')),
  sent_by text not null default 'Admin',
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

drop policy if exists "Notifications are publicly readable" on public.notifications;
create policy "Notifications are publicly readable"
  on public.notifications for select using (true);

drop policy if exists "Only super admins send notifications" on public.notifications;
create policy "Only super admins send notifications"
  on public.notifications for insert
  with check (public.is_super_admin());

drop policy if exists "Only super admins delete notifications" on public.notifications;
create policy "Only super admins delete notifications"
  on public.notifications for delete
  using (public.is_super_admin());

-- Enable Realtime broadcasts for notifications (safe if already added)
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then
  null;
end $$;
