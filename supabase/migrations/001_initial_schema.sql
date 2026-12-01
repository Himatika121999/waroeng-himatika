-- Warung HIMATIKA: initial schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_store_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;
grant execute on function public.is_store_admin() to anon, authenticated;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  description text not null default '', sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  price numeric(12,2) not null default 0 check(price >= 0), short_description text not null default '',
  description text not null default '', contents text not null default '',
  status text not null default 'draft' check(status in ('draft','published')), featured boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key(product_id,category_id)
);
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null, public_url text not null, position integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.store_settings (
  id integer primary key default 1 check(id=1), store_name text not null default 'Warung HIMATIKA',
  tagline text not null default '', whatsapp text not null default '', instagram text not null default '',
  pickup_info text not null default '', about text not null default '', updated_at timestamptz not null default now()
);
insert into public.store_settings(id) values(1) on conflict(id) do nothing;
create index if not exists products_status_idx on public.products(status);
create index if not exists product_images_product_id_idx on public.product_images(product_id);

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_images enable row level security;
alter table public.store_settings enable row level security;

create policy "Admin allowlist is private" on public.admin_users for select to authenticated using (user_id=auth.uid());
create policy "Public read categories" on public.categories for select to anon,authenticated using(true);
create policy "Admin manage categories" on public.categories for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy "Public read published products" on public.products for select to anon,authenticated using(status='published' or public.is_store_admin());
create policy "Admin manage products" on public.products for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy "Public read published product categories" on public.product_categories for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and (p.status='published' or public.is_store_admin())));
create policy "Admin manage product categories" on public.product_categories for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy "Public read published product images" on public.product_images for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and (p.status='published' or public.is_store_admin())));
create policy "Admin manage product images" on public.product_images for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy "Public read store settings" on public.store_settings for select to anon,authenticated using(true);
create policy "Admin manage store settings" on public.store_settings for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy "Public view product images" on storage.objects for select to anon,authenticated using(bucket_id='product-images');
create policy "Admin upload product images" on storage.objects for insert to authenticated with check(bucket_id='product-images' and public.is_store_admin());
create policy "Admin update product images" on storage.objects for update to authenticated using(bucket_id='product-images' and public.is_store_admin()) with check(bucket_id='product-images' and public.is_store_admin());
create policy "Admin delete product images" on storage.objects for delete to authenticated using(bucket_id='product-images' and public.is_store_admin());

-- After creating the admin user in Authentication > Users, add their UUID:
-- insert into public.admin_users(user_id) values ('PASTE_AUTH_USER_UUID_HERE');
