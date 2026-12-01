import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { StoreProvider } from './context/StoreContext'

import Home from './pages/Home'
import Catalog from './pages/Catalog'
import PublicLayout from './layouts/PublicLayout'
const Login = lazy(() => import('./pages/admin/Login'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Products = lazy(() => import('./pages/admin/Products'))
const Categories = lazy(() => import('./pages/admin/Categories'))
const Settings = lazy(() => import('./pages/admin/Settings'))

import AdminRoute from './routes/AdminRoute'
const AdminLayout = lazy(() => import('./components/AdminLayout'))

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Suspense fallback={<p className="p-8 text-center text-sm text-brand-muted">Memuat...</p>}>
        <Routes>
          {/* Publik */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/katalog" element={<Catalog />} />
          </Route>
          <Route path="/admin/login" element={<Login />} />

          {/* Hanya admin terdaftar (divalidasi via is_store_admin) */}
          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </StoreProvider>
  )
}
