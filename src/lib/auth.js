
import { supabase, isSupabaseConfigured } from './supabase'

// Login menggunakan Supabase Auth
export async function signInAdmin(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase belum dikonfigurasi.')
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error

  // Periksa apakah akun terdaftar sebagai admin
  const { data: isAdmin, error: adminError } =
  await supabase.rpc('is_store_admin')

    if (adminError || isAdmin !== true) {
    await supabase.auth.signOut()
    throw new Error('Akun ini tidak memiliki akses admin.')
}
  return data
}

// Logout
export async function signOutAdmin() {
  if (!supabase) return

  const { error } = await supabase.auth.signOut()

  if (error) throw error
}