-- K SPACE purchase QR access. Payment integrations must insert a row only after
-- independently verifying a successful payment (use service_role/webhook only).
create table if not exists public.purchase_access (
  id uuid primary key default gen_random_uuid(),
  access_token uuid not null unique default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  buyer_name text not null,
  creator_name text not null,
  product_title text not null,
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded','cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists purchase_access_buyer_paid_idx on public.purchase_access(buyer_id, created_at desc) where payment_status = 'paid';
create unique index if not exists purchase_access_token_idx on public.purchase_access(access_token);
alter table public.purchase_access enable row level security;
drop policy if exists "Buyers read their paid purchases" on public.purchase_access;
create policy "Buyers read their paid purchases" on public.purchase_access
for select to authenticated using (buyer_id = auth.uid() and payment_status = 'paid');
revoke all on public.purchase_access from anon, authenticated;
grant select on public.purchase_access to authenticated;
-- The buyer can create a signed URL only for an asset belonging to their paid purchase.
drop policy if exists "Buyers read files they purchased" on storage.objects;
create policy "Buyers read files they purchased" on storage.objects
for select to authenticated using (
 bucket_id = 'product-files' and exists (
  select 1 from public.purchase_access pa
  join public.product_assets a on a.product_id = pa.product_id
  where pa.buyer_id = auth.uid() and pa.payment_status = 'paid'
    and a.storage_path = name and a.is_preview = false
 )
);
comment on table public.purchase_access is 'One row per verified paid purchase. Insert/update only from a trusted payment webhook or service-role backend.';
drop policy if exists "Buyers read purchased asset metadata" on public.product_assets;
create policy "Buyers read purchased asset metadata" on public.product_assets
for select to authenticated using (
 exists (select 1 from public.purchase_access pa
   where pa.product_id = product_assets.product_id
     and pa.buyer_id = auth.uid() and pa.payment_status = 'paid')
);
