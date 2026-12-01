import { useEffect, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatPrice, stockLabels } from './ProductCard'
import { useStore } from '../context/StoreContext'

export default function ProductModal({ product, categories, onClose }) {
  const { settings } = useStore()
  const [active, setActive] = useState(0)
  const images = product?.images || []
  const tags = categories.filter(c => product?.categoryIds?.includes(c.id)).map(c => c.name)

  useEffect(() => {
    if (!product) return
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [product, onClose])
  if (!product) return null

  const phone = (settings.whatsapp || '').replace(/\D/g, '')
  const soldOut = product.stockStatus === 'sold_out'
  const message = `Halo ${settings.storeName || 'Warung HIMATIKA'}! Saya tertarik dengan produk berikut:\n\nProduk: ${product.name}\nHarga: ${formatPrice(product.price)}\n\nNama pemesan: \nJumlah: \n\nApakah produk ini ${product.stockStatus === 'preorder' ? 'bisa dipesan lewat pre-order' : 'masih tersedia'}? Terima kasih.`
  const orderUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  const canOrder = product.status === 'published' && phone && !soldOut

  return (
    <div className="ed-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-label={`Detail ${product.name}`} className="ed-modal">
        <button className="ed-modal-close" onClick={onClose} aria-label="Tutup"><X size={20} /></button>
        <div className="ed-modal-grid">
          <div className="ed-gallery">
            <div className="ed-gallery-main">
              {images.length ? <img src={images[active]} alt={`${product.name} ${active + 1}`} /> : <span className="ed-card-ph" aria-hidden="true">∑</span>}
              {images.length > 1 && <>
                <button className="ed-gallery-nav" style={{ left: 0 }} onClick={() => setActive((active - 1 + images.length) % images.length)} aria-label="Foto sebelumnya"><ChevronLeft size={18} /></button>
                <button className="ed-gallery-nav" style={{ right: 0 }} onClick={() => setActive((active + 1) % images.length)} aria-label="Foto berikutnya"><ChevronRight size={18} /></button>
              </>}
            </div>
            {images.length > 1 && <div className="ed-gallery-thumbs">{images.map((src, i) => <button key={i} className="ed-thumb" aria-current={active === i} onClick={() => setActive(i)} aria-label={`Foto ${i + 1}`}><img src={src} alt="" /></button>)}</div>}
          </div>
          <div className="ed-detail">
            <div className="ed-eyebrow">{tags.length ? tags.join(' · ') : 'Product'}</div>
            <h2>{product.name}</h2>
            <p className="ed-detail-price">{formatPrice(product.price)}</p>
            {(product.description || product.shortDescription) && <p className="ed-detail-desc">{product.description || product.shortDescription}</p>}
            <dl className="ed-meta">
              <div><dt>Ketersediaan</dt><dd>{stockLabels[product.stockStatus] || 'Tersedia'}</dd></div>
              {product.contents && <div><dt>Isi / detail</dt><dd>{product.contents}</dd></div>}
              {settings.pickupInfo && <div><dt>Pengambilan</dt><dd>{settings.pickupInfo}</dd></div>}
            </dl>
            <div className="ed-detail-cta">
              {canOrder
                ? <a className="ed-btn ed-btn--block" href={orderUrl} target="_blank" rel="noreferrer">Pesan via WhatsApp <span className="ed-arrow">↗</span></a>
                : <span className="ed-btn ed-btn--block" aria-disabled="true">{soldOut ? 'Stok habis' : phone ? 'Produk tidak tersedia' : 'Nomor WhatsApp belum diatur'}</span>}
              <small>Pemesanan dilanjutkan melalui WhatsApp</small>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
