import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import NotFound from '../NotFound/NotFound'
import { readingTime } from './Blog'
export default function BlogDetails() {
  const { slug } = useParams(); const [p, setP] = useState<any | null | undefined>(undefined); const [rel, setRel] = useState<any[]>([])
  useEffect(() => { setP(undefined); if (!supabase || !slug) return setP(null)
    ;(async () => { const { data } = await supabase!.from('blog_posts').select('*').eq('slug', slug).maybeSingle(); setP(data); if (!data) return
      document.title = `${data.title} | Vishant Ubale`
      setRel((await supabase!.from('blog_posts').select('id,slug,title').neq('id', data.id).eq('category', data.category ?? '').limit(3)).data ?? []) })() }, [slug])
  if (p === undefined) return <p className="page" role="status">Loading…</p>
  if (p === null) return <NotFound />
  return (
    <article className="page scene"><Link to="/blog">All articles</Link><h1>{p.title}</h1>
      <small>{p.published_at && new Date(p.published_at).toLocaleDateString()} · {readingTime(p.content)} min read</small>
      {p.cover_url && <img className="hero-img" src={p.cover_url} alt="" />}
      {(p.content ?? '').split(/\n{2,}/).map((para: string, i: number) => <p key={i} className="prose">{para}</p>)}
      {rel.length > 0 && <><h2>Related</h2><ul>{rel.map(r => <li key={r.id}><Link to={`/blog/${r.slug}`}>{r.title}</Link></li>)}</ul></>}</article>
  )
}
