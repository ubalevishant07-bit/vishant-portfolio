import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Award } from 'lucide-react'
import { useRows } from '../../hooks/useRows'
import { CertificatePreview, type Cert } from './CertificatePreview'

/** Orbit uses real certificate rows. Fewer than 3 certificates falls back to a simple row (no fake duplicates). */
export default function CertificateOrbit() {
  const { rows } = useRows<Cert>('certificates', 'sort_order')
  const [sel, setSel] = useState<Cert | null>(null)
  const list = (rows ?? []).slice(0, 8)
  return (
    <section className="home-sec" aria-labelledby="orb-h">
      <h2 id="orb-h">Certificates</h2>
      {rows !== null && list.length === 0 && <p className="empty">Certificates will appear here once they are added in the admin dashboard.</p>}
      {list.length >= 3 ? (
        <div className="orbit" style={{ ['--n' as string]: list.length }}>
          <div className="orbit__core"><Award aria-hidden="true" /><span>Learning</span></div>
          <ul className="orbit__ring">
            {list.map((c, i) => (
              <li key={c.id} style={{ ['--i' as string]: i }}>
                <button className="orbit__item" onClick={() => setSel(c)} aria-label={`${c.name}, ${c.issuer}`}><Award size={18} aria-hidden="true" /><span>{c.name}</span></button>
              </li>))}
          </ul>
        </div>
      ) : list.length > 0 && <div className="grid">{list.map(c => <button key={c.id} className="card" onClick={() => setSel(c)}><h3>{c.name}</h3><p>{c.issuer}</p></button>)}</div>}
      <p><Link className="btn" to="/certificates">View all certificates</Link></p>
      <CertificatePreview cert={sel} onClose={() => setSel(null)} />
    </section>
  )
}
