-- eddly MVP schema. Run in Supabase SQL Editor.
-- This migration intentionally does not implement payments or creator payouts.
create extension if not exists pgcrypto;

create type public.account_role as enum ('buyer', 'creator', 'admin');
create type public.product_kind as enum ('ebook', 'template', 'course', 'resource');
create type public.product_status as enum ('draft', 'pending', 'published', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.account_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  kind public.product_kind not null,
  price numeric(10,2) not null check (price >= 0),
  currency text not null default 'EGP',
  cover_path text,
  status public.product_status not null default 'draft',
  rejection_reason text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  original_name text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  is_preview boolean not null default false,
  created_at timestamptz not null default now()
);

create index products_status_created_idx on public.products(status, created_at desc);
create index products_creator_idx on public.products(creator_id);
create index products_category_idx on public.products(category_id);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_assets enable row level security;

create policy "Profiles readable by owner" on public.profiles
for select to authenticated using (auth.uid() = id);
create policy "Users can create own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can read own roles" on public.user_roles
for select to authenticated using (auth.uid() = user_id);

create policy "Active categories are public" on public.categories
for select to anon, authenticated using (is_active = true);

create policy "Published products are public" on public.products
for select to anon, authenticated using (status = 'published');
create policy "Creators can read their products" on public.products
for select to authenticated using (auth.uid() = creator_id);
create policy "Creators can create draft products" on public.products
for insert to authenticated with check (
  auth.uid() = creator_id and status in ('draft', 'pending')
);
create policy "Creators can update own draft or rejected products" on public.products
for update to authenticated using (
  auth.uid() = creator_id and status in ('draft', 'rejected')
) with check (
  auth.uid() = creator_id and status in ('draft', 'pending', 'rejected')
);

create policy "Creators can read assets for own products" on public.product_assets
for select to authenticated using (
  exists(select 1 from public.products p where p.id = product_id and p.creator_id = auth.uid())
);
create policy "Creators can add assets to own draft products" on public.product_assets
for insert to authenticated with check (
  exists(select 1 from public.products p where p.id = product_id and p.creator_id = auth.uid() and p.status in ('draft','rejected'))
);

-- Profile creation trigger. Role assignment must be handled by a trusted server-side flow,
-- not by trusting arbitrary client-supplied metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  insert into public.user_roles (user_id, role) values (new.id, 'buyer');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

insert into public.categories(name,slug,description) values
('كتب وأدلة','books','كتب وأدلة رقمية'),
('كورسات','courses','كورسات ودروس تعليمية'),
('قوالب','templates','قوالب وملفات قابلة للاستخدام'),
('موارد رقمية','resources','موارد وأدوات تعليمية')
on conflict (slug) do nothing;

-- IMPORTANT SECURITY TODO before enabling real uploads:
-- Create a private Storage bucket named "product-files".
-- Add storage.objects policies that authorize only the owning creator/admin.
-- Do not make paid files publicly readable or expose service-role keys in browsers.
-- Add audited admin-only moderation policies/functions before production use.