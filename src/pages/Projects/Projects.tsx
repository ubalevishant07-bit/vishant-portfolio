import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export interface Project { id: string; slug: string; title: string; summary: string | null; overview: string | null; problem: string | null; solution: string | null
  features: string[]; technologies: string[]; category: string | null; status: string | null; cover_url: string | null
  github_url: string | null; demo_url: string | null; docs_url: string | null; featured: boolean }

export default function Projects() {
  const [items, setItems] = useState<Project[] | null>(null)
  const [error, setError] = useState(''); const [q, setQ] = useState(''); const [cat, setCat] = useState('All')
  useEffect(() => {
    if (!supabase) { setItems([]); setError('Backend not connected.'); return }
    supabase.from('projects').select('*').order('sort_order').then(({ data, error }) => { if (error) setError('Could not load projects.'); setItems((data as Project[]) ?? []) })
  }, [])
  const cats = useMemo(() => ['All', ...new Set((items ?? []).map(p => p.category).filter(Boolean) as string[])], [items])
  const shown = (items ?? []).filter(p => (cat === 'All' || p.category === cat) && `${p.title} ${p.summary} ${p.technologies.join(' ')}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="page">
      <h1>Projects</h1>
      <div className="filters">
        <label>Search<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
        <div role="group" aria-label="Category">{cats.map(c => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      {items === null ? <p>Loading…</p> : shown.length === 0 ? <p>No projects to show yet.</p> : (
        <div className="grid">{shown.map(p => (
          <Link key={p.id} to={`/projects/${p.slug}`} className="card">
            {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" />}
            <h2>{p.title}</h2><p>{p.summary}</p>
            <p className="tags">{p.technologies.join(', ')}</p>{p.status && <small>{p.status}</small>}
          </Link>))}
        </div>)}
    </section>
  )
}
