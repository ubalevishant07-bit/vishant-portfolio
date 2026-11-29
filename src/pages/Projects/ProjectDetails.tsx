import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { safeUrl } from '../../lib/url'
import type { Project } from './Projects'
import NotFound from '../NotFound/NotFound'

interface Img { id: string; url: string; alt: string | null }
export default function ProjectDetails() {
  const { slug } = useParams()
  const [p, setP] = useState<Project | null | undefined>(undefined)
  const [imgs, setImgs] = useState<Img[]>([]); const [related, setRelated] = useState<Project[]>([])
  useEffect(() => {
    setP(undefined)
    if (!supabase || !slug) { setP(null); return }
    (async () => {
      const { data } = await supabase!.from('projects').select('*').eq('slug', slug).maybeSingle()
      const proj = data as Project | null
      setP(proj)
      if (!proj) return
      document.title = `${proj.title} | Vishant Ubale`
      setImgs(((await supabase!.from('project_images').select('*').eq('project_id', proj.id).order('sort_order')).data as Img[]) ?? [])
      setRelated(((await supabase!.from('projects').select('*').neq('id', proj.id).eq('category', proj.category ?? '').limit(3)).data as Project[]) ?? [])
    })()
  }, [slug])
  if (p === undefined) return <p className="page" role="status">Loading…</p>
  if (p === null) return <NotFound />
  const links = ([['GitHub', p.github_url], ['Live demo', p.demo_url], ['Documentation', p.docs_url]] as const).filter(([, u]) => u && safeUrl(u))
  const Sec = ({ h, children }: { h: string; children?: string | null }) => children ? <><h2>{h}</h2><p style={{ whiteSpace: 'pre-wrap' }}>{children}</p></> : null
  return (
    <article className="page">
      <Link to="/projects">All projects</Link>
      <h1>{p.title}</h1>{p.status && <p>{p.status}</p>}
      {p.cover_url && <img className="hero-img" src={p.cover_url} alt={`${p.title} cover`} />}
      <p className="lead">{p.summary}</p>
      <ul className="social social--list">{links.map(([l, u]) => <li key={l}><a href={safeUrl(u!)!} target="_blank" rel="noopener noreferrer">{l}</a></li>)}</ul>
      <Sec h="Overview">{p.overview}</Sec><Sec h="Problem">{p.problem}</Sec><Sec h="Solution">{p.solution}</Sec>
      {p.features.length > 0 && <><h2>Features</h2><ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul></>}
      {p.technologies.length > 0 && <><h2>Technologies</h2><p>{p.technologies.join(', ')}</p></>}
      {imgs.length > 0 && <><h2>Gallery</h2><div className="grid">{imgs.map(i => <img key={i.id} src={i.url} alt={i.alt ?? ''} loading="lazy" />)}</div></>}
      {related.length > 0 && <><h2>Related projects</h2><ul>{related.map(r => <li key={r.id}><Link to={`/projects/${r.slug}`}>{r.title}</Link></li>)}</ul></>}
    </article>
  )
}
