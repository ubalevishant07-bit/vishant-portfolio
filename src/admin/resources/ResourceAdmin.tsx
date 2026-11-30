import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { safeUrl } from '../../lib/url'
import { uploadFile } from '../../services/upload'
import { RESOURCES, type Field } from './config'

type Row = Record<string, any>
const toForm = (fields: Field[], row?: Row): Row => Object.fromEntries(fields.map(f => [f.key,
  f.type === 'year' ? String(row?.[f.key] ?? '').slice(0, 4) : (row?.[f.key] ?? (f.type === 'checkbox' ? false : f.type === 'tags' ? [] : f.type === 'number' ? 0 : ''))]))

export default function ResourceAdmin() {
  const { resource = '' } = useParams()
  const cfg = RESOURCES[resource]
  const [rows, setRows] = useState<Row[] | null>(null)
  const [form, setForm] = useState<Row>({})
  const [editing, setEditing] = useState<string>()
  const [error, setError] = useState(''); const [ok, setOk] = useState(''); const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!cfg || !supabase) return
    setRows(null)
    const { data, error } = await supabase.from(cfg.table).select('*').order(cfg.order, { ascending: false, nullsFirst: false })
    if (error) setError(error.message)
    setRows(data ?? [])
  }, [cfg])
  useEffect(() => { if (cfg) { setForm(toForm(cfg.fields)); setEditing(undefined); setError(''); setOk(''); load() } }, [cfg, load])
  if (!cfg) return <p>Unknown section.</p>

  async function onFile(f: Field, file?: File) {
    if (!file) return
    setError(''); setBusy(true)
    try { setForm(prev => ({ ...prev, [f.key]: '' })); const url = await uploadFile(file, cfg.table); setForm(prev => ({ ...prev, [f.key]: url })) }
    catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setOk('')
    const out: Row = {}
    for (const f of cfg.fields) {
      let v = form[f.key]
      if (f.type === 'year') v = v ? String(v).slice(0, 4) + '-01-01' : null
      if (f.type === 'url') { if (v) { v = safeUrl(v); if (!v) return setError(`${f.label}: enter a valid https:// address.`) } else v = null }
      if (f.type === 'date' && !v) v = null
      if (f.type === 'file' && f.required && !v) return setError(`${f.label} is required.`)
      if (f.type === 'file' && !v) v = null
      out[f.key] = v
    }
    const payload = cfg.transform ? cfg.transform(out) : out
    setBusy(true)
    const q = editing ? supabase!.from(cfg.table).update(payload).eq('id', editing) : supabase!.from(cfg.table).insert(payload)
    const { error } = await q
    setBusy(false)
    if (error) return setError(error.message)
    setOk('Saved.'); setForm(toForm(cfg.fields)); setEditing(undefined); load()
  }
  async function remove(r: Row) {
    if (!confirm(`Delete "${cfg.label(r)}"? This cannot be undone.`)) return
    const { error } = await supabase!.from(cfg.table).delete().eq('id', r.id)
    if (error) setError(error.message); else load()
  }
  async function flip(r: Row, key: string) {
    const { error } = await supabase!.from(cfg.table).update({ [key]: !r[key] }).eq('id', r.id)
    if (error) setError(error.message); else load()
  }

  return (
    <section>
      <h1>{cfg.title}</h1>
      {error && <p role="alert" className="form-error">{error}</p>}
      {ok && <p role="status">{ok}</p>}
      <form onSubmit={submit} className="admin-form">
        <h2>{editing ? 'Edit entry' : 'Add entry'}</h2>
        {cfg.fields.map(f => (
          <label key={f.key}>{f.label}
            {f.type === 'textarea' ? <textarea rows={4} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
            : f.type === 'checkbox' ? <input type="checkbox" checked={!!form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.checked })} />
            : f.type === 'tags' ? <input value={(Array.isArray(form[f.key]) ? form[f.key] : []).join(', ')} onChange={e => setForm({ ...form, [f.key]: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
            : f.type === 'file' ? <>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" onChange={e => onFile(f, e.target.files?.[0])} />
                {form[f.key] && <small>Uploaded: {form[f.key]}</small>}</>
            : <input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} required={f.required} maxLength={f.type === 'year' ? 4 : undefined} inputMode={f.type === 'year' ? 'numeric' : undefined} pattern={f.type === 'year' ? '[0-9]{4}' : f.pattern}
                value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : f.type === 'year' ? e.target.value.replace(/\D/g, '').slice(0, 4) : e.target.value })} />}
          </label>
        ))}
        <div><button className="btn" disabled={busy}>{busy ? 'Workingâ€¦' : editing ? 'Save changes' : 'Add'}</button>
          {editing && <button type="button" className="btn btn--ghost" onClick={() => { setEditing(undefined); setForm(toForm(cfg.fields)) }}>Cancel</button>}</div>
      </form>
      {rows === null ? <p>Loadingâ€¦</p> : rows.length === 0 ? <p>Nothing here yet. Use the form above to add the first entry.</p> : (
        <ul className="admin-list">
          {rows.map(r => (
            <li key={r.id}>
              <span>{cfg.label(r)}</span>
              {'published' in r && <button onClick={() => flip(r, 'published')}>{r.published ? 'Unpublish' : 'Publish'}</button>}
              {'featured' in r && <button onClick={() => flip(r, 'featured')} aria-pressed={r.featured}>{r.featured ? 'Unfeature' : 'Feature'}</button>}
              <button onClick={() => { setEditing(r.id); setForm(toForm(cfg.fields, r)); window.scrollTo({ top: 0 }) }}>Edit</button>
              <button onClick={() => remove(r)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}




