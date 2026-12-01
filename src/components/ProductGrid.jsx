import { useState } from 'react'
import ProductCard from './ProductCard'
import ProductModal from './ProductModal'

// Grid produk + state loading / error / kosong + modal detail.
export default function ProductGrid({ products, categories, loading, error, onRetry, emptyTitle, emptyText, onResetEmpty }) {
  const [selected, setSelected] = useState(null)
  let body
  if (loading && !products.length) {
    body = <div className="ed-grid" aria-busy="true">{[0, 1, 2, 3].map(i => <div key={i} className="ed-skel" />)}</div>
  } else if (error) {
    body = (
      <div className="ed-empty" role="alert">
        <strong>Katalog gagal dimuat</strong>
        <p>{error}</p>
        <button className="ed-btn" onClick={onRetry}>Coba lagi</button>
      </div>
    )
  } else if (!products.length) {
    body = (
      <div className="ed-empty">
        <strong>{emptyTitle}</strong>
        <p>{emptyText}</p>
        {onResetEmpty && <button className="ed-btn" onClick={onResetEmpty}>Tampilkan semua produk</button>}
      </div>
    )
  } else {
    body = <div className="ed-grid">{products.map((p, i) => <ProductCard key={p.id} product={p} categories={categories} index={i} onOpen={setSelected} />)}</div>
  }
  return (
    <>
      {body}
      {selected && <ProductModal product={selected} categories={categories} onClose={() => setSelected(null)} />}
    </>
  )
}
