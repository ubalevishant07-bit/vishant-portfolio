import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { RESOURCES } from '../resources/config'

export default function AdminLayout() {
  const { signOut } = useAuth()
  return (
    <div className="admin-shell">
      <aside aria-label="Admin">
        <NavLink to="/admin" end>Overview</NavLink>
        {Object.entries(RESOURCES).map(([slug, r]) => <NavLink key={slug} to={`/admin/${slug}`}>{r.title}</NavLink>)}
        <NavLink to="/admin/social">Social links</NavLink>
        <NavLink to="/admin/messages">Messages</NavLink>
        <NavLink to="/">View site</NavLink>
        <button className="link-btn" onClick={signOut}>Sign out</button>
      </aside>
      <div className="admin-main"><Outlet /></div>
    </div>
  )
}
