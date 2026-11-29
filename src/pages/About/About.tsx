import { Link } from 'react-router-dom'
import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
import { SocialLinks } from '../../components/common/SocialLinks'

export default function About() {
  const p = useRows<any>('profile', 'id'); const edu = useRows<any>('education', 'start_date', false)
  const prof = p.rows?.[0]
  return (
    <section className="page scene">
      <PageHead title="About me" intro={prof?.intro || 'Diploma student in Electronics & Computer Engineering at Vidyalankar Polytechnic.'} />
      <Status rows={p.rows} error={p.error} empty="">
        {prof?.avatar_url && <img className="avatar" src={prof.avatar_url} alt={`Portrait of ${prof.full_name}`} />}
        {prof?.about ? <p className="prose">{prof.about}</p> : <p className="empty">The About text has not been added yet. Add it under Admin, Profile.</p>}
        {prof?.currently_learning?.length > 0 && <><h2>Currently learning</h2><ul className="chips">{prof.currently_learning.map((s: string) => <li key={s}>{s}</li>)}</ul></>}
      </Status>
      <h2>Academic timeline</h2>
      <Status rows={edu.rows} error={edu.error} empty="No education entries yet.">
        <ol className="timeline">{(edu.rows ?? []).map(e => <li key={e.id}><strong>{e.course}</strong><br />{e.institution}<br /><small>{e.start_date?.slice(0, 4)} to {e.end_date?.slice(0, 4) || 'present'}</small></li>)}</ol>
      </Status>
      <SocialLinks variant="list" />
      <p><Link to="/education">Full education details</Link> · <Link to="/contact">Get in touch</Link></p>
    </section>
  )
}
