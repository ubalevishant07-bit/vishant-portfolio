import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isConfigured } from '../../lib/supabase'

export default function RequireAdmin() {
  const { session, isAdmin, loading, signOut } = useAuth()
  const loc = useLocation()
  if (!isConfigured) return <p className="page">Supabase is not configured. See the README.</p>
  if (loading) return <p className="page" role="status">Checking access…</p>
  if (!session) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  if (!isAdmin) return (
    <section className="page">
      <h1>No admin access</h1>
      <p>This account is not on the admin list. Add its user ID to <code>admin_users</code>, or sign in with another account.</p>
      <button className="btn" onClick={signOut}>Sign out</button>
    </section>
  )
  return <Outlet />
}
