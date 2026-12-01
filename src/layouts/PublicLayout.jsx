import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Menggulir ke #anchor, atau ke atas saat pindah halaman.
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { el.scrollIntoView(); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function PublicLayout() {
  return (
    <div className="ed">
      <ScrollManager />
      <Navbar />
      <main><Outlet /></main>
      <Footer />
    </div>
  )
}
