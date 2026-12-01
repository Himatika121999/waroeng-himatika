
import { useNavigate } from 'react-router-dom'
import { signOutAdmin } from '../lib/auth'

export default function AdminLayout() {
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await signOutAdmin()
      navigate('/admin/login')
    } catch (error) {
      console.error('Logout gagal:', error.message)
    }
  }

  return (
    <main className="min-h-screen bg-[#FFFAEC] p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-[#340000]">
          Dashboard Admin
        </h1>

        <p className="mt-2 text-[#760002]">
          Selamat datang di pengelolaan Warung HIMATIKA.
        </p>

        <button
          onClick={handleLogout}
          className="mt-8 rounded-lg bg-[#760002] px-5 py-3 text-white"
        >
          Logout
        </button>
      </div>
    </main>
  )
}