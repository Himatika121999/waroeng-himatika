import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, X, Upload, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../components/ProductCard'

const emptyForm = { id: '', name: '', price: '0', shortDescription: '', description: '', contents: '', categoryIds: [], status: 'draft', stockStatus: 'available', featured: false, images: [] }
const makeId = () => `product-${Date.now()}`

export default function Products() {
  const { products, categories, saveProduct, deleteProduct, isSupabaseConfigured } = useStore()
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState('all')
  const shown = useMemo(() => filter === 'all' ? products : products.filter(p => p.status === filter), [products, filter])
  function startNew() { setForm({ ...emptyForm, id: makeId() }); setEditing('new') }
  function startEdit(product) { setForm({ ...product, price: String(product.price) }); setEditing('edit') }
  function close() { setEditing(null) }
  function update(key, value) { setForm(current => ({ ...current, [key]: value })) }
  function toggleCategory(id) { update('categoryIds', form.categoryIds.includes(id) ? form.categoryIds.filter(x => x !== id) : [...form.categoryIds, id]) }
  function addImages(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    setError('')
    files.forEach(file => {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setError(`"${file.name}" ditolak: gunakan PNG, JPG, atau WebP.`); return }
      if (file.size > 5 * 1024 * 1024) { setError(`"${file.name}" ditolak: ukuran maksimal 5 MB.`); return }
      const reader = new FileReader()
      reader.onload = () => setForm(current => ({ ...current, images: [...current.images, reader.result] }))
      reader.readAsDataURL(file)
    })
  }
  function moveImage(index, direction) {
    setForm(current => {
      const target = index + direction
      if (target < 0 || target >= current.images.length) return current
      const images = [...current.images];
      [images[index], images[target]] = [images[target], images[index]]
      return { ...current, images }
    })
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('')
    try { await saveProduct({ ...form, price: Number(form.price), createdAt: form.createdAt || new Date().toISOString() }); setNotice(isSupabaseConfigured ? 'Produk tersimpan ke database.' : 'Produk tersimpan di browser ini (mode demo).'); close(); setTimeout(() => setNotice(''), 3000) }
    catch (err) { setError(err.message || 'Gagal menyimpan produk.') } finally { setBusy(false) }
  }
  async function remove(product) {
    if (window.confirm(`Hapus produk "${product.name}"?`)) { try { await deleteProduct(product.id) } catch (err) { setError(err.message || 'Gagal menghapus produk.') } }
  }
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow text-brand-red">Catalog management</p><h1 className="mt-2 text-2xl font-bold text-brand-ink">Produk</h1><p className="mt-1 text-xs text-brand-muted">Tambah, edit, dan atur publikasi produk.</p></div><button onClick={startNew} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-burgundy px-4 py-3 text-xs font-semibold text-white hover:bg-brand-red"><Plus size={16}/> Tambah produk</button></div>
      {notice && <p className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-xs text-green-700">{notice}</p>}
      {error && !editing && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}
      <div className="mt-6 flex gap-2"><select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border border-brand-line bg-white px-3 py-2 text-xs"><option value="all">Semua status</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Diarsipkan</option></select><span className="self-center text-xs text-brand-muted">{shown.length} produk</span></div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-brand-line bg-white">
        {shown.map(product => <div key={product.id} className="flex items-center gap-3 border-b border-brand-line p-4 last:border-0">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-cream">{product.images?.[0] ? <img src={product.images[0]} className="h-full w-full object-cover"/> : <ImageIcon size={20} className="text-brand-muted/50"/>}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{product.name}</p><p className="mt-1 text-xs text-brand-muted">{formatPrice(product.price)}</p><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] ${product.status === 'published' ? 'bg-green-50 text-green-700' : product.status === 'archived' ? 'bg-gray-100 text-gray-600' : 'bg-amber-50 text-amber-700'}`}>{product.status === 'archived' ? 'archived' : product.status}</span></div>
          <button onClick={() => startEdit(product)} className="rounded-lg border border-brand-line p-2 text-brand-muted hover:text-brand-red" aria-label="Edit"><Pencil size={15}/></button>
          <button onClick={() => remove(product)} className="rounded-lg border border-brand-line p-2 text-brand-muted hover:text-red-600" aria-label="Hapus"><Trash2 size={15}/></button>
        </div>)}
        {!shown.length && <div className="p-12 text-center text-xs text-brand-muted">Belum ada produk pada filter ini.</div>}
      </div>
      {editing && <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"><div className="soft-scrollbar max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-brand-cream p-5 sm:rounded-3xl sm:p-7">
        <div className="flex items-center justify-between"><div><p className="eyebrow text-brand-red">Product form</p><h2 className="mt-1 text-xl font-bold">{editing === 'new' ? 'Tambah produk' : 'Edit produk'}</h2></div><button onClick={close} className="rounded-full bg-white p-2"><X size={18}/></button></div>
        <form onSubmit={save} className="mt-6 space-y-4">
          <Field label="Nama produk"><input required value={form.name} onChange={e => update('name', e.target.value)} className="field" placeholder="Contoh: Sticker Pack"/></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Harga (Rupiah)"><input required min="0" type="number" value={form.price} onChange={e => update('price', e.target.value)} className="field"/></Field><Field label="Status"><select value={form.status} onChange={e => update('status', e.target.value)} className="field"><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Diarsipkan</option></select></Field></div>
          <Field label="Ketersediaan"><select value={form.stockStatus || 'available'} onChange={e => update('stockStatus', e.target.value)} className="field"><option value="available">Tersedia</option><option value="preorder">Pre-order</option><option value="sold_out">Stok habis</option></select></Field>
          <Field label="Deskripsi singkat"><textarea required rows="2" value={form.shortDescription} onChange={e => update('shortDescription', e.target.value)} className="field" placeholder="Ringkasan produk untuk kartu katalog."/></Field>
          <Field label="Deskripsi lengkap"><textarea rows="4" value={form.description} onChange={e => update('description', e.target.value)} className="field" placeholder="Jelaskan produk secara lengkap."/></Field>
          <Field label="Isi / detail produk"><textarea rows="2" value={form.contents} onChange={e => update('contents', e.target.value)} className="field" placeholder="Informasi isi paket atau spesifikasi."/></Field>
          <Field label="Kategori / koleksi"><div className="flex flex-wrap gap-2">{!categories.length && <span className="text-[11px] text-brand-muted">Belum ada kategori. Tambahkan di menu Kategori.</span>}{categories.map(cat => <label key={cat.id} className={`cursor-pointer rounded-full border px-3 py-2 text-[11px] ${form.categoryIds.includes(cat.id) ? 'border-brand-burgundy bg-brand-burgundy text-white' : 'border-brand-line bg-white text-brand-muted'}`}><input type="checkbox" className="sr-only" checked={form.categoryIds.includes(cat.id)} onChange={() => toggleCategory(cat.id)}/>{cat.name}</label>)}</div></Field>
          <Field label="Foto produk"><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-red/40 bg-white px-4 py-5 text-xs font-semibold text-brand-red"><Upload size={17}/> Pilih foto dari perangkat<input type="file" accept="image/png,image/jpeg,image/webp" multiple className="hidden" onChange={addImages}/></label><div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">{form.images.map((image, index) => <div key={index} className="relative aspect-[3/4] overflow-hidden rounded-lg bg-white"><img src={image} alt={`Foto ${index + 1}`} className="h-full w-full object-cover"/>{index === 0 && <span className="absolute left-1 top-1 rounded-full bg-brand-burgundy px-2 py-0.5 text-[8px] font-bold text-white">Sampul</span>}<button type="button" onClick={() => update('images', form.images.filter((_, i) => i !== index))} className="absolute right-1 top-1 rounded-full bg-white p-1 text-red-600" aria-label="Hapus foto"><X size={12}/></button><div className="absolute inset-x-1 bottom-1 flex justify-between"><button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} className="rounded-full bg-white/90 p-1 disabled:opacity-30" aria-label="Geser ke kiri"><ChevronLeft size={12}/></button><button type="button" disabled={index === form.images.length - 1} onClick={() => moveImage(index, 1)} className="rounded-full bg-white/90 p-1 disabled:opacity-30" aria-label="Geser ke kanan"><ChevronRight size={12}/></button></div></div>)}</div><p className="mt-2 text-[10px] text-brand-muted">PNG/JPG/WebP, maks. 5 MB. Foto pertama menjadi sampul; gunakan panah untuk mengubah urutan.</p></Field>
          <label className="flex items-center gap-2 text-xs text-brand-ink"><input type="checkbox" checked={form.featured} onChange={e => update('featured', e.target.checked)}/> Jadikan produk unggulan</label>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
          <div className="flex gap-2 pt-2"><button type="button" onClick={close} className="flex-1 rounded-xl border border-brand-line bg-white px-4 py-3 text-xs font-semibold">Batal</button><button disabled={busy} className="flex-1 rounded-xl bg-brand-burgundy px-4 py-3 text-xs font-semibold text-white disabled:opacity-50">{busy ? 'Menyimpan...' : 'Simpan produk'}</button></div>
        </form>
      </div></div>}
    </div>
  )
}
function Field({ label, children }) { return <label className="block"><span className="mb-2 block text-xs font-semibold text-brand-ink">{label}</span>{children}</label> }
