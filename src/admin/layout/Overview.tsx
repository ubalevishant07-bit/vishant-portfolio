import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const TABLES = ['projects', 'certificates', 'blog_posts', 'skills', 'achievements', 'contact_messages'] as const
export default function Overview() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null)
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    (async () => {
      const entries = await Promise.all(TABLES.map(async t => [t, (await supabase!.from(t).select('*', { count: 'exact', head: true })).count ?? 0] as const))
      setCounts(Object.fromEntries(entries))
      setUnread((await supabase!.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'unread')).count ?? 0)
    })()
  }, [])
  return (
    <section>
      <h1>Overview</h1>
      {!counts ? <p>Loading…</p> : (
        <ul className="admin-list">
          {TABLES.map(t => <li key={t}><span>{t.replace('_', ' ')}</span><strong>{counts[t]}</strong></li>)}
        </ul>
      )}
      <p>{unread} unread {unread === 1 ? 'message' : 'messages'}. <Link to="/admin/messages">Open messages</Link></p>
    </section>
  )
}
