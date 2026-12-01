-- ============================================
-- WARUNG HIMATIKA
-- 007_add_missing_columns.sql
-- Hanya MENAMBAH kolom yang dibutuhkan dashboard.
-- Tidak mengubah RLS, policy, grant, maupun fungsi admin.
-- Aman dijalankan berulang (IF NOT EXISTS).
-- ============================================

alter table public.products
  add column if not exists contents text;            -- isi / kelengkapan produk

alter table public.store_settings
  add column if not exists tagline text,             -- tagline toko
  add column if not exists pickup_info text;         -- informasi pengambilan

-- Verifikasi
select table_name, column_name
from information_schema.columns
where table_schema = 'public'
  and ((table_name = 'products' and column_name = 'contents')
    or (table_name = 'store_settings' and column_name in ('tagline','pickup_info')))
order by table_name, column_name;
