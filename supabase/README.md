# Supabase — Warung HIMATIKA

Skema database AKTUAL adalah **Database Schema v1.0** + migration 002–006 yang sudah dijalankan di Supabase
(admin_users, fungsi `is_store_admin()`, policy tabel, policy Storage).
Berkas `001_initial_schema.sql` versi awal repo ini sudah dihapus karena tidak cocok dengan skema aktual.

## Migration yang perlu dijalankan sekarang
`migrations/007_add_missing_columns.sql` — hanya menambah 3 kolom (`products.contents`,
`store_settings.tagline`, `store_settings.pickup_info`). Tidak menyentuh RLS/policy.

## Pemetaan kode ↔ database
| UI / kode        | Database                                  |
|------------------|-------------------------------------------|
| published        | `products.status = 'active'`              |
| draft / archived | `products.status = 'draft' / 'archived'`  |
| featured         | `products.is_featured`                    |
| foto             | `product_images.image_url`, `sort_order`  |
| WhatsApp         | `store_settings.whatsapp_number`          |
| Instagram        | `store_settings.instagram_url`            |
| Tentang toko     | `store_settings.store_description`        |

## Aturan
- Jangan menjalankan ulang migration yang mendefinisikan ulang policy tanpa audit.
- Jangan memakai `service_role` key di frontend / variabel `VITE_*`.
- Bucket `product-images` harus bersifat public (baca) dengan batas 5 MB dan tipe PNG/JPEG/WebP.
