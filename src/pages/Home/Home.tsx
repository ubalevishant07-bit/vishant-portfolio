import { Link } from 'react-router-dom'
import { ArrowRight, Download } from 'lucide-react'
import { SocialLinks } from '../../components/common/SocialLinks'
import CertificateOrbit from '../../components/common/CertificateOrbit'
import { useRows } from '../../hooks/useRows'
import { isConfigured } from '../../lib/supabase'

export default function Home() {
  const projects = useRows<any>('projects', 'sort_order'); const profile = useRows<any>('profile', 'id'); const ach = useRows<any>('achievements', 'achieved_on', false)
  const featured = (projects.rows ?? []).filter(p => p.featured).slice(0, 3)
  const prof = profile.rows?.[0]; const learning: string[] = prof?.currently_learning ?? []
  const highlights = (ach.rows ?? []).filter(a => a.featured).slice(0, 3)
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Vishant Ubale</p>
        <h1>Building, exploring and creating with technology.</h1>
        <p className="lead">{prof?.intro || 'Diploma student in Electronics & Computer Engineering at Vidyalankar Polytechnic, interested in web development, programming and AI and data projects.'}</p>
        <div className="hero__cta">
          <Link className="btn" to="/projects">View projects <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link className="btn btn--ghost" to="/resume">View resume</Link>
          <Link className="btn btn--ghost" to="/contact">Get in touch</Link>
        </div>
        <SocialLinks />
        {!isConfigured && <p className="notice" role="status">Backend not connected. Add your Supabase keys in .env to load content.</p>}
      </section>

      <section className="home-sec" aria-labelledby="intro-h">
        <h2 id="intro-h">Introduction</h2>
        <p className="prose">{prof?.about ? prof.about.slice(0, 320) + (prof.about.length > 320 ? '…' : '') : 'Electronics & Computer Engineering diploma student at Vidyalankar Polytechnic.'}</p>
        <Link to="/about">More about me</Link>
      </section>

      <section className="home-sec" aria-labelledby="fp-h">
        <h2 id="fp-h">Featured projects</h2>
        {featured.length === 0 ? <p className="empty">Projects marked as featured in the admin dashboard will appear here.</p> :
          <div className="grid">{featured.map(p => <Link key={p.id} to={`/projects/${p.slug}`} className="card">
            {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" />}<h3>{p.title}</h3><p>{p.summary}</p><p className="tags">{(p.technologies ?? []).join(', ')}</p></Link>)}</div>}
        <p><Link to="/projects">All projects</Link></p>
      </section>

      <section className="home-sec" aria-labelledby="ex-h">
        <h2 id="ex-h">Currently exploring</h2>
        {learning.length === 0 ? <p className="empty">Add topics under Admin, Profile, Currently learning.</p> : <ul className="chips chips--lg">{learning.map(l => <li key={l}>{l}</li>)}</ul>}
      </section>

      <section className="home-sec" aria-labelledby="ah-h">
        <h2 id="ah-h">Achievement highlights</h2>
        {highlights.length === 0 ? <p className="empty">Achievements marked as highlighted will appear here.</p> :
          <div className="grid">{highlights.map(a => <div key={a.id} className="card"><h3>{a.title}</h3><p>{a.description}</p></div>)}</div>}
        <p><Link to="/achievements">All achievements</Link></p>
      </section>

      <CertificateOrbit />

      <section className="home-sec cta" aria-labelledby="rc-h">
        <h2 id="rc-h">Resume</h2><p>Always generated from the latest portfolio data.</p>
        <p><Link className="btn" to="/resume"><Download size={16} aria-hidden="true" /> View or download resume</Link></p>
      </section>
      <section className="home-sec cta" aria-labelledby="cc-h">
        <h2 id="cc-h">Let&rsquo;s talk</h2><p>Questions, ideas or opportunities are welcome.</p>
        <p><Link className="btn" to="/contact">Let&rsquo;s connect</Link></p>
      </section>
    </>
  )
}
