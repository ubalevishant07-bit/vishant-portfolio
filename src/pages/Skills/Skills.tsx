import { useMemo, useState } from 'react'
import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
export default function Skills() {
  const { rows, error } = useRows<any>('skills', 'sort_order'); const [q, setQ] = useState('')
  const groups = useMemo(() => { const m = new Map<string, any[]>(); (rows ?? []).filter(s => `${s.name} ${s.category}`.toLowerCase().includes(q.toLowerCase())).forEach(s => m.set(s.category, [...(m.get(s.category) ?? []), s])); return [...m] }, [rows, q])
  return (
    <section className="page scene"><PageHead title="Skills" intro="Tools and technologies I work with, grouped by area." />
      <label>Search skills<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
      <Status rows={rows} error={error} empty="No skills added yet.">
        {groups.length === 0 ? <p className="empty">No skills match your search.</p> : <div className="grid">{groups.map(([cat, items]) => <div className="card" key={cat}><h2>{cat}</h2><ul className="chips">{items.map(s => <li key={s.id}>{s.name}</li>)}</ul></div>)}</div>}
      </Status></section>
  )
}
