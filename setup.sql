-- Run this in Supabase SQL Editor after creating the products bucket.
-- 1) Create the private list of approved admin user IDs.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

-- A signed-in user can only read their own admin membership.
drop policy if exists "Admins can read own membership" on public.admin_users;
create policy "Admins can read own membership"
on public.admin_users for select to authenticated
using (user_id = auth.uid());

-- Public can read products.
alter table public.products enable row level security;
drop policy if exists "Anyone can view products" on public.products;
create policy "Anyone can view products"
on public.products for select to anon, authenticated using (true);

-- Only approved admins can create, update, or delete products.
drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
on public.products for insert to authenticated
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
on public.products for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
on public.products for delete to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Public image viewing in the public "products" bucket.
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
on storage.objects for select to public
using (bucket_id = 'products');

-- Only approved admins can upload/update/delete images in the products bucket.
drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'products'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);
drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
on storage.objects for update to authenticated
using (bucket_id = 'products' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (bucket_id = 'products' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- After signing up your admin account, add its UUID manually in the SQL Editor:
-- insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
