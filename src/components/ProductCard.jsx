export const stockLabels = { available: 'Tersedia', preorder: 'Pre-order', sold_out: 'Stok habis' }

export default function ProductCard({ product, categories, index = 0, onOpen }) {
  const tags = categories.filter(c => product.categoryIds?.includes(c.id)).map(c => c.name)
  const cover = product.images?.[0]
  const badge = product.stockStatus === 'sold_out' ? 'Habis' : product.stockStatus === 'preorder' ? 'Pre-order' : ''
  return (
    <button className="ed-card" onClick={() => onOpen(product)} aria-label={`Lihat detail ${product.name}`}>
      <div className="ed-card-visual" data-index={String(index + 1).padStart(2, '0')}>
        {cover ? <img src={cover} alt={product.name} loading="lazy" /> : <span className="ed-card-ph" aria-hidden="true">∑</span>}
        {badge && <span className="ed-tag">{badge}</span>}
      </div>
      <div className="ed-card-info">
        <div>
          <h3 className="ed-card-name">{product.name}</h3>
          {tags.length > 0 && <p className="ed-card-cat">{tags.slice(0, 2).join(' · ')}</p>}
        </div>
        <span className="ed-card-price">{formatPrice(product.price)}</span>
      </div>
    </button>
  )
}

export function formatPrice(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0)
}
