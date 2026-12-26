-- K SPACE: creator-controlled QR availability for products.
-- QR access must be generated per paid order by a trusted server-side checkout flow.
alter table public.products
  add column if not exists qr_enabled boolean not null default false;

comment on column public.products.qr_enabled is
  'Creator opt-in. Enables offering a secure, order-specific QR access method after payment.';

-- Phase 2 restricts product updates to an explicit column list. Allow creators
-- to update this opt-in flag only on rows already protected by the RLS policy.
grant update (qr_enabled) on public.products to authenticated;

-- Explicit table privileges required by the authenticated marketplace flows.
grant select on public.user_roles to authenticated;
grant select on public.categories to anon, authenticated;
grant select, insert on public.products to authenticated;
grant select on public.products to anon;
grant select, insert on public.product_assets to authenticated;
grant select on public.profiles to anon, authenticated;
