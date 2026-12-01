import { Package, Tags, Eye, FileEdit, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../components/ProductCard'

export default function Dashboard() {
  const { products, categories } = useStore()
  const published = products.filter(p => p.status === 'published').length
  const drafts = products.filter(p => p.status === 'draft').length
  return (
    <div>
      <p className="eyebrow text-brand-red">Overview</p><h1 className="mt-2 text-2xl font-bold text-brand-ink">Dashboard</h1><p className="mt-1 text-xs text-brand-muted">Ringkasan katalog Warung HIMATIKA.</p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Package} label="Total produk" value={products.length}/>
        <Stat icon={Eye} label="Produk dipublikasikan" value={published}/>
        <Stat icon={FileEdit} label="Produk draft" value={drafts}/>
        <Stat icon={Tags} label="Kategori" value={categories.length}/>
      </div>
      <div className="mt-8 rounded-2xl border border-brand-line bg-white p-5">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Produk terbaru</h2><Link to="/admin/products" className="text-xs font-semibold text-brand-red">Kelola produk <ArrowUpRight size={13} className="inline"/></Link></div>
        <div className="mt-4 divide-y divide-brand-line">
          {products.slice(0, 5).map(product => <div key={product.id} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">{product.name}</p><p className="mt-1 text-xs text-brand-muted">{formatPrice(product.price)}</p></div><span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${product.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{product.status === 'published' ? 'Published' : 'Draft'}</span></div>)}
          {!products.length && <p className="py-8 text-center text-xs text-brand-muted">Belum ada produk.</p>}
        </div>
      </div>
    </div>
  )
}
function Stat({ icon: Icon, label, value }) {
  return <div className="rounded-2xl border border-brand-line bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs text-brand-muted">{label}</span><Icon size={18} className="text-brand-red"/></div><p className="mt-4 text-3xl font-bold text-brand-ink">{value}</p></div>
}
