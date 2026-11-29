import { useEffect, useState } from 'react'
import { Printer } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { fetchSocialLinks } from '../../services/social'
import { PageHead } from '../../components/common/State'

const SECTIONS = ['education', 'skills', 'projects', 'achievements', 'certificates', 'links'] as const
type Sec = typeof SECTIONS[number]
const ro = (t: string, o: string, asc = true) => supabase!.from(t).select('*').order(o, { ascending: asc, nullsFirst: false }).then(r => r.data ?? [])

export default function Resume() {
  const [d, setD] = useState<Record<string, any> | null>(null)
  const [tpl, setTpl] = useState<'classic' | 'modern'>('modern')
  const [on, setOn] = useState<Record<Sec, boolean>>({ education: true, skills: true, projects: true, achievements: true, certificates: true, links: true })
  useEffect(() => { // Same tables the public pages use, fetched fresh on every visit: no duplicate resume data.
    if (!supabase) { setD({}); return }
    Promise.all([ro('profile', 'id'), ro('education', 'start_date', false), ro('skills', 'sort_order'), ro('projects', 'sort_order'), ro('achievements', 'achieved_on', false), ro('certificates', 'issued_on', false), ro('experience', 'start_date', false), fetchSocialLinks({ resumeOnly: true }).catch(() => [])])
      .then(([p, education, skills, projects, achievements, certificates, experience, links]) => setD({ profile: p[0], education, skills, projects, achievements, certificates, experience, links }))
  }, [])
  if (!d) return <p className="page" role="status">Loading…</p>
  const p = d.profile; const skillsBy: Record<string, string[]> = {}
  ;(d.skills ?? []).forEach((s: any) => (skillsBy[s.category] ??= []).push(s.name))
  return (
    <section className="page scene">
      <div className="no-print">
        <PageHead title="Resume" intro="Generated live from the portfolio data. Use Print, then choose “Save as PDF” as the destination to download." />
        <div className="filters">
          <label>Template<select value={tpl} onChange={e => setTpl(e.target.value as 'classic' | 'modern')}><option value="modern">Modern</option><option value="classic">Classic</option></select></label>
          <fieldset><legend>Sections</legend>{SECTIONS.map(s => <label key={s} className="inline"><input type="checkbox" checked={on[s]} onChange={e => setOn({ ...on, [s]: e.target.checked })} /> {s}</label>)}</fieldset>
          <button className="btn" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print / Save as PDF</button>
        </div>
      </div>
      <article className={`sheet sheet--${tpl}`}>
        <h2>{p?.full_name || 'Vishant Ubale'}</h2>
        {p?.headline && <p>{p.headline}</p>}{p?.contact_email && <p>{p.contact_email}</p>}
        {p?.intro && <p>{p.intro}</p>}
        {d.experience?.length > 0 && <><h3>Experience</h3>{d.experience.map((e: any) => <p key={e.id}><strong>{e.role}</strong>, {e.organization}</p>)}</>}
        {on.education && d.education?.length > 0 && <><h3>Education</h3>{d.education.map((e: any) => <p key={e.id}><strong>{e.course}</strong>, {e.institution} <small>{e.start_date?.slice(0, 4)} to {e.end_date?.slice(0, 4) || 'present'}</small></p>)}</>}
        {on.skills && Object.keys(skillsBy).length > 0 && <><h3>Skills</h3>{Object.entries(skillsBy).map(([c, s]) => <p key={c}><strong>{c}:</strong> {s.join(', ')}</p>)}</>}
        {on.projects && d.projects?.length > 0 && <><h3>Projects</h3>{d.projects.map((x: any) => <p key={x.id}><strong>{x.title}</strong>{x.technologies?.length ? ` (${x.technologies.join(', ')})` : ''}<br />{x.summary}</p>)}</>}
        {on.achievements && d.achievements?.length > 0 && <><h3>Achievements</h3>{d.achievements.map((a: any) => <p key={a.id}>{a.title}</p>)}</>}
        {on.certificates && d.certificates?.length > 0 && <><h3>Certificates</h3>{d.certificates.map((c: any) => <p key={c.id}>{c.name}, {c.issuer}</p>)}</>}
        {on.links && d.links?.length > 0 && <><h3>Links</h3>{d.links.map((l: any) => <p key={l.id}>{l.label || l.platform}: {l.url.replace(/^(https:\/\/|mailto:)/, '')}</p>)}</>}
        {!p && !d.education?.length && !d.skills?.length && <p className="empty">Resume content will appear as you add profile, education, skills and projects.</p>}
      </article>
    </section>
  )
}
