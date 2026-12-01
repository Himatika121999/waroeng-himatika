import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import ProductGrid from '../components/ProductGrid'
import { useStore } from '../context/StoreContext'

export default function Catalog() {
  const { products, categories, dataLoading, dataError, refreshCatalog } = useStore()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  const published = useMemo(() => products.filter(p => p.status === 'published'), [products])
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return published.filter(p =>
      (category === 'all' || p.categoryIds?.includes(category)) &&
      (!q || `${p.name} ${p.shortDescription} ${p.description}`.toLowerCase().includes(q))
    )
  }, [published, category, query])
  const filtering = category !== 'all' || query.trim() !== ''
  const reset = () => { setCategory('all'); setQuery('') }

  return (
    <section className="ed-section ed-container" style={{ paddingTop: 48 }}>
      <div className="ed-heading">
        <div>
          <div className="ed-eyebrow">Katalog</div>
          <h1 className="ed-h2" style={{ fontSize: 'clamp(40px, 5vw, 64px)' }}>Semua koleksi.</h1>
          <p>Jelajahi seluruh produk dan merchandise HIMATIKA.</p>
        </div>
      </div>

      <div className="ed-tools">
        <div className="ed-chips" role="group" aria-label="Filter kategori">
          <button className="ed-chip" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>Semua</button>
          {categories.map(c => <button key={c.id} className="ed-chip" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>)}
        </div>
        <label className="ed-search">
          <Search size={15} aria-hidden="true" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari produk..." aria-label="Cari produk" />
        </label>
      </div>
      {!dataLoading && !dataError && published.length > 0 && <p className="ed-count" aria-live="polite">{visible.length} produk{filtering ? ' ditemukan' : ''}</p>}

      <ProductGrid
        products={visible} categories={categories} loading={dataLoading} error={dataError} onRetry={() => refreshCatalog().catch(() => {})}
        emptyTitle={filtering ? 'Produk belum ditemukan' : 'Belum ada produk'}
        emptyText={filtering ? 'Coba kata kunci atau kategori yang berbeda.' : 'Produk akan segera hadir. Pantau terus Warung HIMATIKA.'}
        onResetEmpty={filtering ? reset : undefined}
      />
    </section>
  )
}
