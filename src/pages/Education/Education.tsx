import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
export default function Education() {
  const { rows, error } = useRows<any>('education', 'start_date', false)
  return (
    <section className="page scene"><PageHead title="Education" />
      <Status rows={rows} error={error} empty="No education entries yet.">
        <ol className="timeline">{(rows ?? []).map(e => <li key={e.id}><h2>{e.course}</h2><p>{e.institution}{e.department ? `, ${e.department}` : ''}</p><small>{e.start_date?.slice(0, 4)} to {e.end_date?.slice(0, 4) || 'present'}</small>{e.description && <p>{e.description}</p>}</li>)}</ol>
      </Status></section>
  )
}
