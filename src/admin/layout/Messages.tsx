import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
interface Msg { id: string; full_name: string; email: string; subject: string; message: string; status: 'unread' | 'read' | 'archived'; created_at: string }

export default function Messages() {
  const [rows, setRows] = useState<Msg[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    const { data, error } = await supabase!.from('contact_messages').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message); setRows((data as Msg[]) ?? [])
  }, [])
  useEffect(() => { load() }, [load])
  const set = async (id: string, status: Msg['status']) => { const { error } = await supabase!.from('contact_messages').update({ status }).eq('id', id); if (error) setError(error.message); else load() }
  const del = async (id: string) => { if (!confirm('Delete this message permanently?')) return; const { error } = await supabase!.from('contact_messages').delete().eq('id', id); if (error) setError(error.message); else load() }
  return (
    <section>
      <h1>Messages</h1>
      {error && <p role="alert" className="form-error">{error}</p>}
      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p>No messages yet. Messages sent from the contact form appear here.</p> : rows.map(m => (
        <article key={m.id} className="msg" data-status={m.status}>
          <h2>{m.subject}</h2>
          <p><strong>{m.full_name}</strong> <a href={`mailto:${m.email}`}>{m.email}</a> <small>{new Date(m.created_at).toLocaleString()} · {m.status}</small></p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{m.message}</p>
          <button onClick={() => set(m.id, m.status === 'unread' ? 'read' : 'unread')}>Mark as {m.status === 'unread' ? 'read' : 'unread'}</button>
          <button onClick={() => set(m.id, m.status === 'archived' ? 'read' : 'archived')}>{m.status === 'archived' ? 'Unarchive' : 'Archive'}</button>
          <button onClick={() => del(m.id)}>Delete</button>
        </article>
      ))}
    </section>
  )
}
