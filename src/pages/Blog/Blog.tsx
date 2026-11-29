import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
export const readingTime = (t: string | null) => Math.max(1, Math.round((t ?? '').split(/\s+/).filter(Boolean).length / 200))
export default function Blog() {
  const { rows, error } = useRows<any>('blog_posts', 'published_at', false)
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All')
  const cats = useMemo(() => ['All', ...new Set((rows ?? []).map(p => p.category).filter(Boolean) as string[])], [rows])
  const shown = (rows ?? []).filter(p => (cat === 'All' || p.category === cat) && `${p.title} ${p.excerpt}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="page scene"><PageHead title="Journal" intro="Notes on what I am building and learning." />
      <div className="filters"><label>Search<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
        <div role="group" aria-label="Category">{cats.map(c => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div></div>
      <Status rows={rows} error={error} empty="No articles published yet.">
        <div className="grid">{shown.map(p => <Link key={p.id} to={`/blog/${p.slug}`} className="card">
          {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" />}{p.featured && <small>Featured</small>}
          <h2>{p.title}</h2><p>{p.excerpt}</p><small>{p.published_at && new Date(p.published_at).toLocaleDateString()} · {readingTime(p.content)} min read</small></Link>)}</div>
      </Status></section>
  )
}
