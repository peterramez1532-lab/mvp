-- Phase 2: creator workflow, private assets and server-enforced moderation.
-- Run after 001_initial_schema.sql. Safe to re-run where practical.
create schema if not exists private;

alter type public.product_kind add value if not exists 'pdf_document';
alter type public.product_kind add value if not exists 'powerpoint';

-- Keep the existing "course" kind for backward compatibility.
alter table public.products add column if not exists submitted_at timestamptz;
alter table public.products add column if not exists published_at timestamptz;
alter table public.products add column if not exists review_notes text;

-- A creator role is additive: buyer remains assigned.
create or replace function public.enable_creator()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  insert into public.user_roles(user_id, role)
  values (auth.uid(), 'creator'::public.account_role)
  on conflict (user_id, role) do nothing;
end;
$$;
revoke all on function public.enable_creator() from public;
grant execute on function public.enable_creator() to authenticated;

create or replace function private.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'::public.account_role
  );
$$;
revoke all on function private.is_admin() from public, anon, authenticated;

-- Creators submit drafts for review; they cannot write status/review columns directly.
create or replace function public.submit_product_for_review(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'creator'::public.account_role
  ) then raise exception 'Creator permission required'; end if;
  update public.products
     set status = 'pending',
         submitted_at = now(),
         rejection_reason = null,
         review_notes = null,
         updated_at = now()
   where id = p_product_id
     and creator_id = auth.uid()
     and status in ('draft','rejected');
  if not found then raise exception 'Product not found or cannot be submitted'; end if;
end;
$$;
revoke all on function public.submit_product_for_review(uuid) from public;
grant execute on function public.submit_product_for_review(uuid) to authenticated;

-- Only users granted admin by a trusted administrator/database operator can review.
create or replace function public.review_product(
  p_product_id uuid,
  p_decision text,
  p_rejection_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'Administrator permission required';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception 'Invalid review decision';
  end if;
  if p_decision = 'rejected' and nullif(trim(p_rejection_reason), '') is null then
    raise exception 'A rejection reason is required';
  end if;

  update public.products
     set status = case when p_decision = 'approved' then 'published'::public.product_status
                       else 'rejected'::public.product_status end,
         rejection_reason = case when p_decision = 'rejected' then trim(p_rejection_reason) else null end,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         published_at = case when p_decision = 'approved' then now() else null end,
         updated_at = now()
   where id = p_product_id and status = 'pending';
  if not found then raise exception 'Pending product not found'; end if;
end;
$$;
revoke all on function public.review_product(uuid,text,text) from public;
grant execute on function public.review_product(uuid,text,text) to authenticated;

-- Restrict direct column writes from browser roles. RPCs above run as function owner.
revoke update on public.products from anon, authenticated;
grant update (category_id, title, slug, description, kind, price, currency, cover_path, updated_at)
on public.products to authenticated;

drop policy if exists "Creators can create draft products" on public.products;
create policy "Creators can create draft products" on public.products
for insert to authenticated with check (
  auth.uid() = creator_id
  and status = 'draft'
  and exists(select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'creator')
);
drop policy if exists "Creators can update own draft or rejected products" on public.products;
create policy "Creators can update own draft or rejected products" on public.products
for update to authenticated using (
  auth.uid() = creator_id and status in ('draft','rejected')
) with check (
  auth.uid() = creator_id and status in ('draft','rejected')
);

-- Keep public catalog limited to published products, creators see their own products.
drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products
for select to anon, authenticated using (
  status = 'published' or auth.uid() = creator_id
);

-- Assets are private metadata. No anonymous read, and only owners may add files to editable products.
drop policy if exists "Creators can read assets for own products" on public.product_assets;
create policy "Creators can read assets for own products" on public.product_assets
for select to authenticated using (
  exists(select 1 from public.products p where p.id = product_id and p.creator_id = auth.uid())
);
drop policy if exists "Creators can add assets to own draft products" on public.product_assets;
create policy "Creators can add assets to own draft products" on public.product_assets
for insert to authenticated with check (
  exists(select 1 from public.products p where p.id = product_id
    and p.creator_id = auth.uid() and p.status in ('draft','rejected'))
  and storage_path like auth.uid()::text || '/' || product_id::text || '/%'
);

-- Private bucket. Storage enforces a 50 MiB ceiling and the accepted MIME types.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-files', 'product-files', false, 52428800,
  array[
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Creator uploads own product files" on storage.objects;
create policy "Creator uploads own product files" on storage.objects
for insert to authenticated with check (
  bucket_id = 'product-files'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.products p
    where p.id::text = (storage.foldername(name))[2]
      and p.creator_id = auth.uid()
      and p.status in ('draft','rejected')
  )
);
drop policy if exists "Creator reads own product files" on storage.objects;
create policy "Creator reads own product files" on storage.objects
for select to authenticated using (
  bucket_id = 'product-files'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.products p
    where p.id::text = (storage.foldername(name))[2]
      and p.creator_id = auth.uid()
  )
);
drop policy if exists "Creator deletes own editable product files" on storage.objects;
create policy "Creator deletes own editable product files" on storage.objects
for delete to authenticated using (
  bucket_id = 'product-files'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.products p
    where p.id::text = (storage.foldername(name))[2]
      and p.creator_id = auth.uid()
      and p.status in ('draft','rejected')
  )
);

-- Explicitly keep the moderation API inaccessible to anonymous callers.


-- Public catalog can display the public name of creators who have published products.
drop policy if exists "Public names of published creators" on public.profiles;
create policy "Public names of published creators" on public.profiles
for select to anon, authenticated using (
  exists(select 1 from public.products p where p.creator_id = profiles.id and p.status = 'published')
);


-- Moderators can inspect pending submissions; creator users cannot.
drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products" on public.products
for select to authenticated using (private.is_admin());

-- Defense in depth: object key must have an allowed extension and match allowed MIME metadata.
drop policy if exists "Creator uploads own product files" on storage.objects;
create policy "Creator uploads own product files" on storage.objects
for insert to authenticated with check (
  bucket_id = 'product-files'
  and (storage.foldername(name))[1] = auth.uid()::text
  and lower(storage.extension(name)) in ('pdf','ppt','pptx','zip')
  and coalesce((metadata->>'size')::bigint, 0) <= 52428800
  and (
    (lower(storage.extension(name)) = 'pdf' and metadata->>'mimetype' = 'application/pdf')
    or (lower(storage.extension(name)) = 'ppt' and metadata->>'mimetype' = 'application/vnd.ms-powerpoint')
    or (lower(storage.extension(name)) = 'pptx' and metadata->>'mimetype' = 'application/vnd.openxmlformats-officedocument.presentationml.presentation')
    or (lower(storage.extension(name)) = 'zip' and metadata->>'mimetype' in ('application/zip','application/x-zip-compressed','application/octet-stream'))
  )
  and exists (
    select 1 from public.products p
    where p.id::text = (storage.foldername(name))[2]
      and p.creator_id = auth.uid()
      and p.status in ('draft','rejected')
  )
);

grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
drop policy if exists "Admins can read creator profiles" on public.profiles;
create policy "Admins can read creator profiles" on public.profiles
for select to authenticated using (private.is_admin());

-- Moderators may inspect submitted files for pending products only.
drop policy if exists "Admins can read pending product asset metadata" on public.product_assets;
create policy "Admins can read pending product asset metadata" on public.product_assets
for select to authenticated using (
  private.is_admin()
  and exists(select 1 from public.products p where p.id = product_id and p.status = 'pending')
);
drop policy if exists "Admins can read pending product files" on storage.objects;
create policy "Admins can read pending product files" on storage.objects
for select to authenticated using (
  bucket_id = 'product-files'
  and private.is_admin()
  and exists (
    select 1 from public.products p
    where p.id::text = (storage.foldername(name))[2]
      and p.status = 'pending'
  )
);
