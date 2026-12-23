-- ============================================================================
-- CollegeConnect — Free Supabase Database Schema (Copy & Paste into SQL Editor)
-- ============================================================================
-- Passwords are automatically hashed (bcrypt) by Supabase Auth (auth.users).
-- Never create your own plaintext password column!

-- 1. Public student profiles (linked 1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null check (char_length(username) >= 3),
  email text not null,
  full_name text,
  campus_id text not null default 'jntuh',
  created_at timestamptz not null default now()
);

-- 2. Campus events & colour-coded notices
create table if not exists public.events (
  id text primary key,
  campus_id text not null,
  category text not null,
  category_label text not null,
  title text not null check (char_length(title) >= 3),
  event_date text not null,
  venue text not null,
  description text not null,
  organizer text not null default 'Student Submission',
  likes integer not null default 0,
  rsvps integer not null default 0,
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. Campus chat messages (supports anonymous posting)
create table if not exists public.chat_messages (
  id text primary key,
  campus_id text not null,
  author_name text not null default 'Anonymous',
  author_id uuid references auth.users (id) on delete set null,
  is_anonymous boolean not null default true,
  body text not null check (char_length(body) between 1 and 240),
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── Enable Row Level Security (RLS) ──
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles: only the signed-in owner can read/edit their full profile row (keeps emails private!)
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

-- Safe username-to-email lookup RPC for login without exposing all emails publicly
create or replace function public.get_email_for_username(uname text)
returns text as $$
  select email from public.profiles where username = lower(trim(uname)) limit 1;
$$ language sql security definer stable;

grant execute on function public.get_email_for_username(text) to anon, authenticated;

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Events: publicly readable; authenticated users can post; owner can delete
drop policy if exists "Events are publicly readable" on public.events;
create policy "Events are publicly readable"
  on public.events for select using (true);

drop policy if exists "Signed-in users can post events" on public.events;
create policy "Signed-in users can post events"
  on public.events for insert with check (auth.uid() is not null);

drop policy if exists "Authors can delete own events" on public.events;
create policy "Authors can delete own events"
  on public.events for delete using (auth.uid() = author_id);

-- Chat: publicly readable; authenticated users can post; owner can delete
drop policy if exists "Chat messages are publicly readable" on public.chat_messages;
create policy "Chat messages are publicly readable"
  on public.chat_messages for select using (true);

drop policy if exists "Signed-in users can send chat" on public.chat_messages;
create policy "Signed-in users can send chat"
  on public.chat_messages for insert with check (auth.uid() is not null);

drop policy if exists "Authors can delete own chat" on public.chat_messages;
create policy "Authors can delete own chat"
  on public.chat_messages for delete using (auth.uid() = author_id);

-- Optional: Automatically create a profile row when a user signs up via Google OAuth
create or replace function public.handle_new_user()
returns trigger as $$
declare
  base_user text;
begin
  base_user := coalesce(
    new.raw_user_meta_data ->> 'username',
    regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9_]', '', 'g')
  );
  if char_length(base_user) < 3 then
    base_user := 'student_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  insert into public.profiles (id, username, email, full_name, campus_id)
  values (
    new.id,
    base_user || '_' || substr(replace(new.id::text, '-', ''), 1, 4),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', base_user),
    coalesce(new.raw_user_meta_data ->> 'campus_id', 'jntuh')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
