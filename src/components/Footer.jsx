import { useStore } from '../context/StoreContext'
import BrandLogo from './BrandLogo'

export default function Footer() {
  const { settings } = useStore()
  const phone = (settings.whatsapp || '').replace(/\D/g, '')
  const ig = settings.instagram
  const igUrl = ig ? (ig.startsWith('http') ? ig : `https://instagram.com/${ig.replace('@', '')}`) : ''
  return (
    <footer className="ed-footer" id="kontak">
      <div className="ed-container">
        <div className="ed-footer-layout">
          <div>
            <BrandLogo light />
            <p className="ed-footer-note">{settings.tagline || 'Merchandise, karya, dan cerita dari HIMATIKA.'}</p>
          </div>
          <div className="ed-footer-group">
            <div className="ed-footer-label">Hubungi kami</div>
            {phone && <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>}
            {igUrl && <a href={igUrl} target="_blank" rel="noreferrer">Instagram ↗</a>}
            {!phone && !igUrl && <p>Kontak belum diatur.</p>}
            {settings.pickupInfo && <p style={{ marginTop: 8, color: 'rgba(255,255,255,.65)' }}>Pengambilan: {settings.pickupInfo}</p>}
          </div>
          <div className="ed-footer-group">
            <div className="ed-footer-label">Organisasi</div>
            <p>HIMATIKA<br />UIN Sunan Gunung Djati Bandung</p>
          </div>
        </div>
        <div className="ed-footer-bottom">© {new Date().getFullYear()} {settings.storeName}. Seluruh hak dilindungi.</div>
      </div>
    </footer>
  )
}
