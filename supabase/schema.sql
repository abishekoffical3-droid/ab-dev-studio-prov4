-- AB DEV STUDIO production data model
-- Run in Supabase SQL Editor after creating a Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  service_type text not null,
  note text not null check (char_length(note) between 5 and 4000),
  status text not null default 'pending' check (status in ('pending','reviewing','completed','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.release_catalog (
  id uuid primary key default gen_random_uuid(),
  repository text not null,
  github_release_id bigint not null,
  tag_name text not null,
  release_name text,
  html_url text not null,
  published_at timestamptz,
  prerelease boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now(),
  unique(repository, github_release_id)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'User'))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Prevent users from granting themselves admin privileges.
create or replace function public.prevent_self_role_change()
returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and auth.role() <> 'service_role' then
    raise exception 'Role changes require an authorized server operation';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
for each row execute procedure public.prevent_self_role_change();

alter table public.profiles enable row level security;
alter table public.service_requests enable row level security;
alter table public.release_catalog enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profile read own" on public.profiles;
create policy "profile read own" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "profile update own" on public.profiles;
create policy "profile update own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "service request read own" on public.service_requests;
create policy "service request read own" on public.service_requests for select to authenticated using (auth.uid() = user_id);
drop policy if exists "service request create own" on public.service_requests;
create policy "service request create own" on public.service_requests for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "public read releases" on public.release_catalog;
create policy "public read releases" on public.release_catalog for select to anon, authenticated using (true);

-- Admin access is intentionally server-side via service role; no client admin policy.
