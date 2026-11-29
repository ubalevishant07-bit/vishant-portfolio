import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { PLATFORMS, type SocialLink } from '../../types'
import { saveSocialLink, deleteSocialLink, reorderSocialLinks } from '../../services/social'

const blank = { platform: 'github', label: '', url: '', icon: '', enabled: true, in_resume: false }

export default function SocialLinksAdmin() {
  const [rows, setRows] = useState<SocialLink[] | null>(null)
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState<string>()
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase) { setError('Supabase is not configured. See the README.'); setRows([]); return }
    const { data, error } = await supabase.from('social_links').select('*').order('sort_order')
    if (error) setError(error.message)
    setRows((data as SocialLink[]) ?? [])
  }, [])
  useEffect(() => { load() }, [load])

  async function submit(e: FormEvent) {
    e.preventDefault(); setError('')
    try { await saveSocialLink({ ...form, label: form.label || null, icon: form.icon || null }, editing); setForm(blank); setEditing(undefined); load() }
    catch (err) { setError((err as Error).message) }
  }
  async function move(i: number, dir: -1 | 1) {
    if (!rows) return
    const next = [...rows]; const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setRows(next)
    try { await reorderSocialLinks(next.map(r => r.id)) } catch (err) { setError((err as Error).message); load() }
  }
  async function remove(id: string) {
    if (!confirm('Delete this link? This cannot be undone.')) return
    try { await deleteSocialLink(id); load() } catch (err) { setError((err as Error).message) }
  }

  return (
    <section aria-labelledby="sl-h">
      <h1 id="sl-h">Social links</h1>
      {error && <p role="alert" className="form-error">{error}</p>}
      <form onSubmit={submit} className="admin-form">
        <label>Platform
          <select value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>Display label (optional)<input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} /></label>
        <label>URL<input required value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://" /></label>
        <label><input type="checkbox" checked={form.enabled} onChange={e => setForm({ ...form, enabled: e.target.checked })} /> Show on site</label>
        <label><input type="checkbox" checked={form.in_resume} onChange={e => setForm({ ...form, in_resume: e.target.checked })} /> Include in resume</label>
        <button className="btn">{editing ? 'Save changes' : 'Add link'}</button>
      </form>
      {rows === null ? <p>Loading…</p> : rows.length === 0 ? <p>No links yet. Add your first profile above.</p> : (
        <ul className="admin-list">
          {rows.map((r, i) => (
            <li key={r.id}>
              <span>{r.label || r.platform} <small>{r.url}</small> {!r.enabled && <em>(hidden)</em>}</span>
              <button onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button onClick={() => { setEditing(r.id); setForm({ platform: r.platform, label: r.label ?? '', url: r.url, icon: r.icon ?? '', enabled: r.enabled, in_resume: r.in_resume }) }}>Edit</button>
              <button onClick={() => remove(r.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
