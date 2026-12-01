import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

// Gerbang seluruh route admin.
// Login berhasil TIDAK cukup: hak admin selalu divalidasi lewat public.is_store_admin().
export default function AdminRoute() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let alive = true

    async function checkAdmin() {
      if (!isSupabaseConfigured || !supabase) {
        if (alive) setStatus('unauthorized')
        return
      }

      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session) {
        if (alive) setStatus('unauthorized')
        return
      }

      const { data, error } = await supabase.rpc('is_store_admin')

      if (error) {
        // Gangguan jaringan/server: tolak akses, tetapi jangan paksa logout.
        if (alive) setStatus('unauthorized')
        return
      }
      if (data !== true) {
        await supabase.auth.signOut()
        if (alive) setStatus('unauthorized')
        return
      }
      if (alive) setStatus('authorized')
    }

    checkAdmin()

    // Jika sesi berakhir / logout di tab lain, keluarkan dari dashboard.
    let subscription
    if (isSupabaseConfigured && supabase) {
      const result = supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT' && alive) setStatus('unauthorized')
      })
      subscription = result.data.subscription
    }

    return () => {
      alive = false
      subscription?.unsubscribe()
    }
  }, [])

  if (status === 'checking') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-cream">
        <p className="text-sm text-brand-burgundy">Memeriksa akses admin...</p>
      </main>
    )
  }

  if (status === 'unauthorized') return <Navigate to="/admin/login" replace />

  return <Outlet />
}
