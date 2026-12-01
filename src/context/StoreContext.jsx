import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedCategories, seedProducts, seedSettings } from '../data/seed'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  fetchCatalog,
  saveProduct as saveProductRemote,
  removeProduct,
  saveCategory as saveCategoryRemote,
  removeCategory,
  saveSettings as saveSettingsRemote,
} from '../lib/storeApi'

const StoreContext = createContext(null)

// localStorage hanya dipakai pada mode demo (tanpa Supabase).
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const emptySettings = { storeName: 'Warung HIMATIKA', tagline: '', whatsapp: '', instagram: '', pickupInfo: '', about: '' }

export function StoreProvider({ children }) {
  const demo = !isSupabaseConfigured
  const [products, setProducts] = useState(() => (demo ? read('wh_products_v1', seedProducts) : []))
  const [categories, setCategories] = useState(() => (demo ? read('wh_categories_v1', seedCategories) : []))
  const [settings, setSettings] = useState(() => (demo ? read('wh_settings_v1', seedSettings) : emptySettings))
  const [isAdmin, setIsAdmin] = useState(false)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [dataLoading, setDataLoading] = useState(isSupabaseConfigured)
  const [dataError, setDataError] = useState('')

  // Status admin = hasil is_store_admin(), BUKAN sekadar adanya sesi login.
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let alive = true

    async function verify(session) {
      if (!session) { if (alive) setIsAdmin(false); return }
      const { data, error } = await supabase.rpc('is_store_admin')
      if (alive) setIsAdmin(!error && data === true)
    }

    supabase.auth.getSession().then(async ({ data }) => {
      await verify(data.session)
      if (alive) setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Ditunda agar tidak memanggil Supabase di dalam callback auth (menghindari deadlock).
      setTimeout(() => verify(session), 0)
    })
    return () => { alive = false; subscription.unsubscribe() }
  }, [])

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured) return
    setDataLoading(true)
    try {
      const data = await fetchCatalog()
      setProducts(data.products)
      setCategories(data.categories)
      if (data.settings) setSettings(data.settings)
      setDataError('')
    } catch (error) {
      setDataError(error.message || 'Gagal memuat katalog.')
      throw error
    } finally {
      setDataLoading(false)
    }
  }, [])

  useEffect(() => { refreshCatalog().catch(() => {}) }, [refreshCatalog])
  // Muat ulang saat status admin berubah (admin bisa melihat produk draft).
  useEffect(() => { if (isSupabaseConfigured && !authLoading) refreshCatalog().catch(() => {}) }, [isAdmin, authLoading, refreshCatalog])

  useEffect(() => { if (settings.storeName) document.title = settings.storeName }, [settings.storeName])
  useEffect(() => { if (demo) localStorage.setItem('wh_products_v1', JSON.stringify(products)) }, [demo, products])
  useEffect(() => { if (demo) localStorage.setItem('wh_categories_v1', JSON.stringify(categories)) }, [demo, categories])
  useEffect(() => { if (demo) localStorage.setItem('wh_settings_v1', JSON.stringify(settings)) }, [demo, settings])

  const value = useMemo(() => ({
    products, categories, settings, isAdmin, authLoading, dataLoading, dataError, isSupabaseConfigured, refreshCatalog,

    async signOut() {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      }
      setIsAdmin(false)
    },

    async saveProduct(product) {
      if (isSupabaseConfigured) { await saveProductRemote(product); await refreshCatalog() }
      else setProducts(cur => cur.some(x => x.id === product.id) ? cur.map(x => x.id === product.id ? product : x) : [product, ...cur])
    },
    async deleteProduct(id) {
      if (isSupabaseConfigured) { await removeProduct(id); await refreshCatalog() }
      else setProducts(cur => cur.filter(x => x.id !== id))
    },
    async saveCategory(category) {
      if (isSupabaseConfigured) { await saveCategoryRemote(category); await refreshCatalog() }
      else setCategories(cur => cur.some(x => x.id === category.id) ? cur.map(x => x.id === category.id ? category : x) : [...cur, category])
    },
    async deleteCategory(id) {
      if (isSupabaseConfigured) { await removeCategory(id); await refreshCatalog() }
      else {
        setCategories(cur => cur.filter(x => x.id !== id))
        setProducts(cur => cur.map(p => ({ ...p, categoryIds: (p.categoryIds || []).filter(x => x !== id) })))
      }
    },
    async saveSettings(next) {
      if (isSupabaseConfigured) await saveSettingsRemote(next)
      setSettings(next)
    },
  }), [products, categories, settings, isAdmin, authLoading, dataLoading, dataError, refreshCatalog])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used inside StoreProvider')
  return value
}
