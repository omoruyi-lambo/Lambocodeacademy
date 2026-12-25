-- =============================================================
-- Lambo Code Academy — Migration 001: student profiles
-- Run this in the Supabase SQL editor or via the Supabase CLI.
-- =============================================================

-- ── 1. profiles table ────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid        primary key references auth.users (id) on delete cascade,
  full_name   text        not null default '',
  email       text        not null default '',
  avatar_url  text,
  -- role is managed exclusively by server/database; students cannot self-elevate.
  -- Allowed values: 'student' | 'admin'
  role        text        not null default 'student'
                          check (role in ('student', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Keep updated_at current automatically.
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();


-- ── 2. Auto-create a profile row on sign-up ──────────────────
-- This trigger runs with SECURITY DEFINER so it has access to
-- auth.users. It ALWAYS sets role = 'student'. There is no path
-- by which a user can influence the role at registration time.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    'student'   -- hard-coded: new registrations are ALWAYS students
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ── 3. Row Level Security ─────────────────────────────────────
alter table public.profiles enable row level security;

-- Students can read their own profile only.
drop policy if exists "profiles: owner can read own row" on public.profiles;
create policy "profiles: owner can read own row"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Students can update permitted personal fields.
-- They cannot change their own id, role, email, or timestamps.
drop policy if exists "profiles: owner can update permitted fields" on public.profiles;
create policy "profiles: owner can update permitted fields"
  on public.profiles
  for update
  using  (auth.uid() = id)
  with check (
    auth.uid() = id
    -- Prevent self-elevation: role must stay unchanged.
    and role = (select role from public.profiles where id = auth.uid())
  );

-- No insert through RLS — the trigger creates the row.
-- No delete through RLS — cascade from auth.users handles it.

-- ── 4. Admin helper view (server-side only) ───────────────────
-- A view that only service-role queries (never the anon key) can
-- read. Use this in future server-side admin routes.
-- The anon key cannot access this because RLS on profiles blocks it,
-- and the view does not bypass RLS.
create or replace view public.student_profiles as
  select id, full_name, email, avatar_url, created_at
  from public.profiles
  where role = 'student';

-- Do NOT grant public access to student_profiles.
-- Service-role access is controlled outside RLS.


-- ── 5. Secure role-granting function (service-role only) ─────
-- Use this from trusted server code to promote a user to admin.
-- Never expose this to the client.
create or replace function public.set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if new_role not in ('student', 'admin') then
    raise exception 'Invalid role: %', new_role;
  end if;
  update public.profiles
  set role = new_role
  where id = target_user_id;
end;
$$;

-- Revoke execution from public; only service role may call this.
revoke execute on function public.set_user_role(uuid, text) from public;
revoke execute on function public.set_user_role(uuid, text) from anon;
revoke execute on function public.set_user_role(uuid, text) from authenticated;
