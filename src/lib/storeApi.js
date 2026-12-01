import { supabase } from './supabase'

// ============================================================
// Pemetaan ke skema Supabase AKTUAL (Database Schema v1.0 + 007):
//   products.status        : 'draft' | 'active' | 'archived'   (UI: 'published' = 'active')
//   products.is_featured   : boolean
//   product_images         : image_url, alt_text, sort_order   (tanpa storage_path)
//   store_settings         : id=true, store_name, whatsapp_number, instagram_url,
//                            store_description (+ tagline, pickup_info dari 007)
//   categories.description : boleh null
// ============================================================

const bucket = 'product-images'
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = value => typeof value === 'string' && UUID_RE.test(value)

const slugify = value => value.toLowerCase().trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const check = result => { if (result.error) throw result.error; return result.data }

// UI <-> database
const statusToDb = status => (status === 'published' ? 'active' : status)
const statusToUi = status => (status === 'active' ? 'published' : status)

// Path file di Storage diturunkan dari public URL karena tabel tidak menyimpan storage_path.
function pathFromUrl(url) {
  const marker = `/object/public/${bucket}/`
  const index = typeof url === 'string' ? url.indexOf(marker) : -1
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + marker.length).split('?')[0])
}

async function uniqueSlug(table, base, id) {
  const root = base || 'item'
  for (let n = 1; n <= 50; n++) {
    const slug = n === 1 ? root : `${root}-${n}`
    const rows = check(await supabase.from(table).select('id').eq('slug', slug).neq('id', id).limit(1)) || []
    if (!rows.length) return slug
  }
  return `${root}-${id.slice(0, 8)}`
}

function mapProduct(row) {
  return {
    id: row.id, name: row.name, slug: row.slug, price: Number(row.price),
    shortDescription: row.short_description || '', description: row.description || '',
    contents: row.contents || '', categoryIds: (row.product_categories || []).map(x => x.category_id),
    status: statusToUi(row.status), featured: Boolean(row.is_featured),
    stockStatus: row.stock_status || 'available',
    images: [...(row.product_images || [])].sort((a, b) => a.sort_order - b.sort_order).map(x => x.image_url),
    createdAt: row.created_at,
  }
}

export async function fetchCatalog() {
  const [p, c, s] = await Promise.all([
    supabase.from('products').select('*, product_categories(category_id), product_images(id,image_url,sort_order)').order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('sort_order').order('name'),
    supabase.from('store_settings').select('*').eq('id', true).maybeSingle(),
  ])
  const products = check(p) || [], categories = check(c) || [], settings = check(s)
  return {
    products: products.map(mapProduct),
    categories: categories.map(x => ({ id: x.id, name: x.name, slug: x.slug, description: x.description || '' })),
    settings: settings ? {
      storeName: settings.store_name || 'Warung HIMATIKA',
      tagline: settings.tagline || '',
      whatsapp: settings.whatsapp_number || '',
      instagram: settings.instagram_url || '',
      pickupInfo: settings.pickup_info || '',
      about: settings.store_description || '',
    } : null,
  }
}

async function uploadDataUrl(productId, dataUrl, sortOrder, altText) {
  const blob = await (await fetch(dataUrl)).blob()
  if (!ALLOWED_TYPES.includes(blob.type)) throw new Error('Format foto harus PNG, JPG, atau WebP.')
  if (blob.size > MAX_IMAGE_BYTES) throw new Error('Ukuran setiap foto maksimal 5 MB.')
  const ext = blob.type.split('/')[1].replace('jpeg', 'jpg')
  const path = `${productId}/${crypto.randomUUID()}.${ext}`
  check(await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false }))
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  const { error } = await supabase.from('product_images').insert({ product_id: productId, image_url: data.publicUrl, alt_text: altText, sort_order: sortOrder })
  if (error) {
    await supabase.storage.from(bucket).remove([path]) // jangan tinggalkan file yatim
    throw error
  }
}

export async function saveProduct(product) {
  const name = (product.name || '').trim()
  if (!name) throw new Error('Nama produk wajib diisi.')
  const price = Number(product.price)
  if (!Number.isFinite(price) || price < 0) throw new Error('Harga harus berupa angka 0 atau lebih.')
  const status = statusToDb(product.status)
  if (!['draft', 'active', 'archived'].includes(status)) throw new Error('Status produk tidak valid.')

  const id = isUuid(product.id) ? product.id : crypto.randomUUID()
  const slug = await uniqueSlug('products', slugify(name), id)

  // updated_at diurus trigger database.
  check(await supabase.from('products').upsert({
    id, name, slug, price, status, is_featured: Boolean(product.featured),
    stock_status: ['available', 'preorder', 'sold_out'].includes(product.stockStatus) ? product.stockStatus : 'available',
    short_description: product.shortDescription || '', description: product.description || '',
    contents: product.contents || '',
  }))

  // Relasi kategori: hanya UUID valid; hapus yang dilepas, tambah yang baru.
  const wanted = [...new Set((product.categoryIds || []).filter(isUuid))]
  const currentRel = (check(await supabase.from('product_categories').select('category_id').eq('product_id', id)) || []).map(x => x.category_id)
  const toRemove = currentRel.filter(cid => !wanted.includes(cid))
  const toAdd = wanted.filter(cid => !currentRel.includes(cid))
  if (toRemove.length) check(await supabase.from('product_categories').delete().eq('product_id', id).in('category_id', toRemove))
  if (toAdd.length) check(await supabase.from('product_categories').insert(toAdd.map(category_id => ({ product_id: id, category_id }))))

  // Foto: urutan di form = sort_order. Upload baru, urutkan, lalu hapus yang dibuang.
  const desired = product.images || []
  const existing = check(await supabase.from('product_images').select('id,image_url,sort_order').eq('product_id', id)) || []
  const byUrl = new Map(existing.map(img => [img.image_url, img]))
  const keep = new Set(desired.filter(v => typeof v === 'string' && !v.startsWith('data:')))

  for (let i = 0; i < desired.length; i++) {
    const value = desired[i]
    if (typeof value !== 'string') continue
    if (value.startsWith('data:')) await uploadDataUrl(id, value, i, name)
    else {
      const row = byUrl.get(value)
      if (row && row.sort_order !== i) check(await supabase.from('product_images').update({ sort_order: i }).eq('id', row.id))
    }
  }

  const removed = existing.filter(img => !keep.has(img.image_url))
  if (removed.length) {
    check(await supabase.from('product_images').delete().in('id', removed.map(img => img.id)))
    const paths = removed.map(img => pathFromUrl(img.image_url)).filter(Boolean)
    if (paths.length) check(await supabase.storage.from(bucket).remove(paths))
  }
}

export async function removeProduct(id) {
  if (!isUuid(id)) throw new Error('ID produk tidak valid.')
  const images = check(await supabase.from('product_images').select('image_url').eq('product_id', id)) || []
  const paths = images.map(x => pathFromUrl(x.image_url)).filter(Boolean)
  // Hapus produk dulu (relasi & metadata gambar ikut terhapus via cascade), baru file di Storage.
  check(await supabase.from('products').delete().eq('id', id))
  if (paths.length) await supabase.storage.from(bucket).remove(paths)
}

export async function saveCategory(category) {
  const name = (category.name || '').trim()
  if (!name) throw new Error('Nama kategori wajib diisi.')
  const id = isUuid(category.id) ? category.id : crypto.randomUUID()
  const slug = await uniqueSlug('categories', slugify(name), id)
  // is_active & sort_order tidak dikirim: kategori baru memakai default (aktif), kategori lama tidak berubah.
  check(await supabase.from('categories').upsert({ id, name, slug, description: category.description || '' }))
}

export async function removeCategory(id) {
  if (!isUuid(id)) throw new Error('ID kategori tidak valid.')
  check(await supabase.from('categories').delete().eq('id', id))
}

export async function saveSettings(s) {
  check(await supabase.from('store_settings').upsert({
    id: true,
    store_name: s.storeName, tagline: s.tagline, whatsapp_number: s.whatsapp,
    instagram_url: s.instagram, pickup_info: s.pickupInfo, store_description: s.about,
  }))
}
