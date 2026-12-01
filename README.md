# Warung HIMATIKA

Website katalog merchandise HIMATIKA. Pengunjung melihat produk dan memesan lewat WhatsApp; admin mengelola produk, kategori, foto, dan info toko lewat dashboard.

**Stack:** React 19 · Vite · Tailwind CSS 4 · React Router · Supabase (Postgres, Auth, Storage) · Lucide React

## Menjalankan di komputer

```bash
npm install
cp .env.example .env     # lalu isi URL & publishable key Supabase
npm run dev
```

Perintah lain: `npm run build` (produksi), `npm run lint`, `npm run preview`.

> Folder `node_modules` dan `dist` sengaja tidak disimpan di repository/zip. Jalankan `npm install` setelah mengunduh proyek.

## Setup Supabase
Lihat `supabase/README.md`. Ringkasnya: jalankan `supabase/migrations/001_initial_schema.sql`, buat satu user di Authentication, lalu daftarkan UUID-nya ke tabel `admin_users`.

## Struktur
```
src/
  styles/       design-tokens.css (acuan visual), editorial.css (halaman publik)
  layouts/      PublicLayout (navbar + footer)
  components/   Navbar, Footer, ProductCard, ProductGrid, ProductModal, AdminLayout, BrandLogo
  context/      StoreContext (state katalog + status admin)
  lib/          supabase.js, auth.js (login + cek admin), storeApi.js (CRUD)
  pages/        Home.jsx, Catalog.jsx, admin/{Login,Dashboard,Products,Categories,Settings}.jsx
  routes/       AdminRoute.jsx (proteksi route admin)
```

## Aturan keamanan (jangan dilanggar)
1. Hak admin selalu divalidasi lewat `public.is_store_admin()`, bukan sekadar adanya sesi login.
2. Jangan hapus tabel `admin_users`; jangan beri CRUD/Storage ke semua user `authenticated`.
3. Jangan pernah memakai `service_role` key di frontend atau variabel `VITE_*`.
4. Audit dulu sebelum menjalankan ulang migration yang mengubah policy.

## Deploy (Vercel / Netlify)
1. Push ke GitHub (file `.env` sudah di-`.gitignore`).
2. Import repo, build command `npm run build`, output `dist`.
3. Isi Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Rewrite SPA sudah disiapkan (`vercel.json`, `public/_redirects`).
5. Di Supabase → Authentication → URL Configuration, tambahkan URL website produksi.

## Pergantian admin kepengurusan
1. Supabase → Authentication → Users: buat akun untuk admin baru.
2. SQL Editor: `insert into public.admin_users(user_id) values ('UUID_ADMIN_BARU');`
3. Admin lama dicabut dengan: `delete from public.admin_users where user_id = 'UUID_ADMIN_LAMA';`
4. Ubah nomor WhatsApp/Instagram di dashboard → Pengaturan.

## Panduan singkat admin
- **Produk:** status *Draft* tidak tampil di publik; *Published* tampil. Foto pertama = sampul, urutan diatur dengan tombol panah. Format PNG/JPG/WebP, maks. 5 MB.
- **Kategori:** satu produk boleh punya beberapa kategori. Menghapus kategori tidak menghapus produk.
- **Pengaturan:** nomor WhatsApp memakai format internasional tanpa `+` (contoh `6281234567890`).
