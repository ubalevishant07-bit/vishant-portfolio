import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
export default function Achievements() {
  const { rows, error } = useRows<any>('achievements', 'achieved_on', false)
  return (
    <section className="page scene"><PageHead title="Achievements" />
      <Status rows={rows} error={error} empty="No achievements added yet.">
        <ol className="timeline">{(rows ?? []).map(a => <li key={a.id}><h2>{a.title}</h2>{a.achieved_on && <small>{new Date(a.achieved_on).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</small>}{a.description && <p>{a.description}</p>}{a.image_url && <img src={a.image_url} alt={a.title} loading="lazy" width={320} />}</li>)}</ol>
      </Status></section>
  )
}
