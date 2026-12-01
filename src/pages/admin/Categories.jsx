import { useState } from 'react'
import { Plus, Pencil, Trash2, X, Tags } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export default function Categories() {
  const { categories, products, saveCategory, deleteCategory } = useStore()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const flash = text => { setNotice(text); setTimeout(() => setNotice(''), 3000) }
  async function save(event) { event.preventDefault(); setBusy(true); setError(''); try { await saveCategory(form); setForm(null); flash('Kategori tersimpan.') } catch (err) { setError(err.message || 'Gagal menyimpan kategori.') } finally { setBusy(false) } }
  async function remove(category) { if (window.confirm(`Hapus kategori ${category.name}? Produk tidak akan dihapus.`)) { try { await deleteCategory(category.id); flash('Kategori dihapus.') } catch (err) { setError(err.message || 'Gagal menghapus kategori.') } } }
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow text-brand-red">Collection management</p><h1 className="mt-2 text-2xl font-bold">Kategori</h1><p className="mt-1 text-xs text-brand-muted">Kelola pengelompokan desain dan koleksi.</p></div><button onClick={() => { setError(''); setForm({ id: `cat-${Date.now()}`, name: '', description: '' }) }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-burgundy px-4 py-3 text-xs font-semibold text-white"><Plus size={16}/> Tambah kategori</button></div>
      {notice && <p className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-xs text-green-700">{notice}</p>}
      {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {!categories.length && <p className="rounded-2xl border border-dashed border-brand-line bg-white/60 p-10 text-center text-xs text-brand-muted sm:col-span-2">Belum ada kategori.</p>}
        {categories.map(category => <div key={category.id} className="flex items-start gap-3 rounded-2xl border border-brand-line bg-white p-5"><div className="rounded-xl bg-brand-cream p-3 text-brand-red"><Tags size={19}/></div><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{category.name}</h3><p className="mt-1 text-xs leading-5 text-brand-muted">{category.description || 'Belum ada deskripsi.'}</p><p className="mt-3 text-[10px] text-brand-red">{products.filter(p => p.categoryIds?.includes(category.id)).length} produk terkait</p></div><div className="flex gap-1"><button onClick={() => setForm(category)} className="rounded-lg p-2 text-brand-muted hover:text-brand-red"><Pencil size={15}/></button><button onClick={() => remove(category)} className="rounded-lg p-2 text-brand-muted hover:text-red-600"><Trash2 size={15}/></button></div></div>)}
      </div>
      {form && <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/60 p-4"><form onSubmit={save} className="w-full max-w-md rounded-2xl bg-brand-cream p-6"><div className="flex items-center justify-between"><h2 className="font-bold">{categories.some(c => c.id === form.id) ? 'Edit kategori' : 'Kategori baru'}</h2><button type="button" onClick={() => setForm(null)}><X size={18}/></button></div><label className="mt-5 block text-xs font-semibold">Nama kategori<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="field mt-2" placeholder="Nama kategori"/></label><label className="mt-4 block text-xs font-semibold">Deskripsi<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="field mt-2" rows="3" placeholder="Deskripsi singkat"/></label><button disabled={busy} className="mt-5 w-full rounded-xl bg-brand-burgundy px-4 py-3 text-xs font-semibold text-white disabled:opacity-50">{busy ? 'Menyimpan...' : 'Simpan kategori'}</button></form></div>}
    </div>
  )
}
