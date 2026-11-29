import { useMemo, useState } from 'react'
import { FileText } from 'lucide-react'
import { useRows } from '../../hooks/useRows'
import { PageHead, Status } from '../../components/common/State'
import { CertificatePreview, type Cert } from '../../components/common/CertificatePreview'
export default function Certificates() {
  const { rows, error } = useRows<Cert>('certificates', 'issued_on', false)
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [sel, setSel] = useState<Cert | null>(null)
  const cats = useMemo(() => ['All', ...new Set((rows ?? []).map(c => c.category).filter(Boolean) as string[])], [rows])
  const shown = (rows ?? []).filter(c => (cat === 'All' || c.category === cat) && `${c.name} ${c.issuer}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="page scene"><PageHead title="Certificates" intro="Courses and credentials, with previews." />
      <div className="filters"><label>Search<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
        <div role="group" aria-label="Category">{cats.map(c => <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div></div>
      <Status rows={rows} error={error} empty="No certificates added yet.">
        {shown.length === 0 ? <p className="empty">No certificates match your filters.</p> : <div className="grid">{shown.map(c => (
          <button key={c.id} className="card" onClick={() => setSel(c)}>
            {c.file_type === 'image' && c.file_url ? <img src={c.file_url} alt="" loading="lazy" /> : <FileText size={40} aria-hidden="true" />}
            <h2>{c.name}</h2><p>{c.issuer}</p>{c.issued_on && <small>{new Date(c.issued_on).getFullYear()}</small>}</button>))}</div>}
      </Status>
      <CertificatePreview cert={sel} onClose={() => setSel(null)} /></section>
  )
}
