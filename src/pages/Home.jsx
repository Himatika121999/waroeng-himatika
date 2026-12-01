import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { useStore } from '../context/StoreContext'

export default function Home() {
  const { products, categories, settings, dataLoading, dataError, refreshCatalog } = useStore()
  const published = useMemo(() => products.filter(p => p.status === 'published'), [products])
  // Produk pilihan: yang ditandai featured; jika belum ada, tampilkan produk terbaru.
  const featured = useMemo(() => {
    const picks = published.filter(p => p.featured)
    return (picks.length ? picks : published).slice(0, 4)
  }, [published])
  // Hero: foto semua produk unggulan (maks. 3).
  const heroProducts = useMemo(() => published.filter(p => p.featured && p.images?.[0]).slice(0, 3), [published])

  return (
    <>
      <section className="ed-hero ed-container" id="beranda">
        <div className="ed-kicker">Merchandise &amp; karya HIMATIKA</div>
        <div className="ed-hero-layout">
          <div className="ed-hero-copy">
            <h1 className="ed-h1">Objects<br />with a <em>story.</em></h1>
            <p className="ed-hero-desc">{settings.tagline || 'Ruang untuk menemukan merchandise, produk, dan karya kreatif HIMATIKA. Setiap benda punya ide, setiap koleksi menyimpan cerita.'}</p>
            <div className="ed-hero-actions">
              <Link className="ed-btn" to="/katalog">Lihat koleksi <span className="ed-arrow">↗</span></Link>
              <Link className="ed-link" to="/#tentang">Tentang kami</Link>
            </div>
          </div>
          {heroProducts.length ? (
            <div className="ed-hero-art ed-hero-art--photos" data-count={heroProducts.length}>
              {heroProducts.map((p, i) => (
                <figure key={p.id} className="ed-hero-fig">
                  <img src={p.images[0]} alt={p.name} />
                  <figcaption>Fig. {String(i + 1).padStart(2, '0')} — {p.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="ed-hero-art ed-hero-art--illus" role="img" aria-label="Ilustrasi tote bag merchandise HIMATIKA">
              <span className="ed-art-index">Fig. 01 — Community goods</span>
              <div className="ed-art-disc" />
              <div className="ed-art-bag"><div className="ed-bag-print">∑<small>HIMATIKA</small></div></div>
            </div>
          )}
        </div>
      </section>

      <section className="ed-section ed-container" id="koleksi">
        <div className="ed-heading">
          <div>
            <div className="ed-eyebrow">Curated for the community</div>
            <h2 className="ed-h2">Temukan koleksimu.</h2>
            <p>Produk pilihan dan identitas kreatif HIMATIKA.</p>
          </div>
          <Link className="ed-heading-link" to="/katalog">Lihat semua produk ↗</Link>
        </div>
        <ProductGrid
          products={featured} categories={categories} loading={dataLoading} error={dataError} onRetry={() => refreshCatalog().catch(() => {})}
          emptyTitle="Belum ada produk" emptyText="Produk akan segera hadir. Pantau terus Warung HIMATIKA."
        />
      </section>

      <section className="ed-story ed-container" id="tentang">
        {/* <div className="ed-story-aside"><span className="ed-story-symbol">∑</span></div> */}
        <div className="ed-story-copy">
          <div className="ed-eyebrow">More than merchandise</div>
          <h2>Made of ideas.<br />Kept as stories.</h2>
          <p>Warung HIMATIKA menjadi ruang untuk mengenalkan produk, karya, dan kreativitas keluarga besar HIMATIKA. Koleksi yang hadir bukan sekadar barang, tetapi bagian kecil dari cerita komunitas kami.</p>
          <Link className="ed-link ed-link--primary" to={{ pathname: '/', hash: '#kontak' }}>Hubungi kami ↗</Link>
        </div>
      </section>
    </>
  )
}
