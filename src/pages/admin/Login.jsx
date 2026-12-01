
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInAdmin } from '../../lib/auth'
import { useStore } from '../../context/StoreContext'

export default function Login() {
  const navigate = useNavigate()
  const { settings } = useStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await signInAdmin(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-brand-cream px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-brand-line bg-white p-8"
      >
        <p className="text-sm font-semibold tracking-widest text-brand-burgundy">
          HIMATIKA
        </p>

        <h1 className="mt-3 text-3xl font-bold text-brand-deep">
          Admin Login
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Masuk untuk mengelola {settings.storeName}.
        </p>

        <div className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-burgundy"
              placeholder="Masukkan email admin"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand-burgundy"
              placeholder="Masukkan password"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-brand-burgundy px-4 py-3 font-semibold text-white hover:bg-brand-deep disabled:opacity-60"
        >
          {loading ? 'Memproses...' : 'Masuk sebagai Admin'}
        </button>
      </form>
    </main>
  )
}