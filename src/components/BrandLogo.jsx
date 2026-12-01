import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

// Logo: tanda ∑ + nama toko (dari Pengaturan). Jika public/logo/warung-himatika.png ada, logo resmi menggantikan ∑.
export default function BrandLogo({ light = false }) {
  const { settings } = useStore()
  const [hasLogo, setHasLogo] = useState(false)
  const name = (settings.storeName || 'Warung HIMATIKA').toUpperCase()
  const [first, ...rest] = name.split(' ')
  const second = rest.join(' ')
  return (
    <Link to="/" className={`ed-brand ${light ? 'ed-brand--light' : ''}`} aria-label={`${settings.storeName} - Beranda`}>
      <span className={`ed-brand-mark ${hasLogo ? 'ed-brand-mark--logo' : ''}`}>
        {!hasLogo && '∑'}
        <img src="/logo/warung-himatika.png" alt="" onLoad={() => setHasLogo(true)} onError={e => { e.currentTarget.style.display = 'none' }} />
      </span>
      <span className="ed-brand-name">{first}{second && <><br />{second}</>}</span>
    </Link>
  )
}
