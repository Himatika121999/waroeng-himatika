import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const links = [
    { label: 'Beranda', to: '/', current: pathname === '/' },
    { label: 'Katalog', to: '/katalog', current: pathname === '/katalog' },
    { label: 'Tentang', to: '/#tentang' },
    { label: 'Kontak', to: { pathname, hash: '#kontak' } },
  ]
  return (
    <header className="ed-header">
      <div className="ed-container ed-nav">
        <BrandLogo />
        <nav className="ed-nav-links" aria-label="Navigasi utama">
          {links.map(l => <Link key={l.label} to={l.to} aria-current={l.current ? 'page' : undefined}>{l.label}</Link>)}
        </nav>
        <Link className="ed-nav-cta" to="/katalog">Jelajahi koleksi <span className="ed-arrow">↗</span></Link>
        <button className="ed-menu-btn" onClick={() => setOpen(!open)} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      <nav className="ed-mobile-menu" data-open={open} aria-label="Navigasi seluler">
        <div className="ed-container">
          {links.map(l => <Link key={l.label} to={l.to} onClick={() => setOpen(false)}>{l.label}<span>↗</span></Link>)}
        </div>
      </nav>
    </header>
  )
}
