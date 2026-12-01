import { useEffect, useState } from 'react'
import { Save, Image } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export default function Settings() {
  const { settings, saveSettings, isSupabaseConfigured } = useStore()
  const [form, setForm] = useState(settings)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { setForm(settings) }, [settings])
  async function submit(event) { event.preventDefault(); setError('')
    let wa = (form.whatsapp || '').replace(/\D/g, '')
    if (wa.startsWith('0')) wa = '62' + wa.slice(1)
    if (wa && (wa.length < 9 || wa.length > 15)) { setError('Nomor WhatsApp tidak valid. Gunakan format internasional, contoh 6281234567890.'); return }
    if (!form.storeName.trim()) { setError('Nama toko wajib diisi.'); return }
    setBusy(true); try { await saveSettings({ ...form, whatsapp: wa }); setSaved(true); setTimeout(() => setSaved(false), 2500) } catch (err) { setError(err.message || 'Gagal menyimpan pengaturan.') } finally { setBusy(false) } }
  return (
    <div>
      <p className="eyebrow text-brand-red">Store configuration</p><h1 className="mt-2 text-2xl font-bold">Pengaturan website</h1><p className="mt-1 text-xs text-brand-muted">Atur identitas dan informasi Warung HIMATIKA.</p>
      <form onSubmit={submit} className="mt-7 max-w-2xl rounded-2xl border border-brand-line bg-white p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3"><div className="rounded-xl bg-brand-cream p-3 text-brand-red"><Image size={19}/></div><div><p className="text-sm font-semibold">Area logo</p><p className="text-[10px] text-brand-muted">Logo resmi dapat ditempatkan pada public/logo/warung-himatika.png.</p></div></div>
        <Field label="Nama toko"><input className="field" value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })}/></Field>
        <Field label="Tagline"><input className="field" value={form.tagline} onChange={e => setForm({ ...form, tagline: e.target.value })}/></Field>
        <Field label="Nomor WhatsApp (format internasional, tanpa +)"><input className="field" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="6281234567890"/></Field>
        <Field label="Instagram (username atau URL)"><input className="field" value={form.instagram} onChange={e => setForm({ ...form, instagram: e.target.value })} placeholder="@himatika_uinsgd"/></Field>
        <Field label="Informasi pengambilan"><textarea className="field" rows="2" value={form.pickupInfo} onChange={e => setForm({ ...form, pickupInfo: e.target.value })}/></Field>
        <Field label="Tentang Warung HIMATIKA"><textarea className="field" rows="4" value={form.about} onChange={e => setForm({ ...form, about: e.target.value })}/></Field>
        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {saved && <p className="mb-4 rounded-lg bg-green-50 p-3 text-xs text-green-700">{isSupabaseConfigured ? 'Pengaturan tersimpan ke database.' : 'Pengaturan tersimpan di browser ini.'}</p>}
        <button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-brand-burgundy px-5 py-3 text-xs font-semibold text-white disabled:opacity-50"><Save size={15}/> {busy ? 'Menyimpan...' : 'Simpan pengaturan'}</button>
      </form>
    </div>
  )
}
function Field({ label, children }) { return <label className="mb-4 block"><span className="mb-2 block text-xs font-semibold">{label}</span>{children}</label> }
