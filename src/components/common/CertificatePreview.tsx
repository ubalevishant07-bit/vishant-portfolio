import { useEffect, useRef } from 'react'
import { safeUrl } from '../../lib/url'
export interface Cert { id: string; name: string; issuer: string; issued_on: string | null; credential_id: string | null; credential_url: string | null; category: string | null; file_url: string | null; file_type: 'image' | 'pdf' | null }
export function CertificatePreview({ cert, onClose }: { cert: Cert | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (!d) return; if (cert && !d.open) d.showModal(); if (!cert && d.open) d.close() }, [cert])
  const cred = cert?.credential_url ? safeUrl(cert.credential_url) : null
  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-label={cert ? `${cert.name} certificate` : 'Certificate'} onClick={e => { if (e.target === ref.current) onClose() }}>
      {cert && <div>
        <h2>{cert.name}</h2><p>{cert.issuer}{cert.issued_on ? `, ${new Date(cert.issued_on).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}` : ''}</p>
        {cert.file_url && cert.file_type === 'pdf' ? <iframe title={`${cert.name} PDF`} src={cert.file_url} className="modal__pdf" />
          : cert.file_url ? <img src={cert.file_url} alt={`${cert.name} certificate`} /> : <p className="empty">No file uploaded for this certificate.</p>}
        {cert.credential_id && <p>Credential ID: {cert.credential_id}</p>}
        <p>{cred && <a className="btn btn--ghost" href={cred} target="_blank" rel="noopener noreferrer">Verify credential</a>} {cert.file_url && cert.file_type === 'pdf' && <a className="btn btn--ghost" href={cert.file_url} target="_blank" rel="noopener noreferrer">Open PDF</a>} <button className="btn" onClick={onClose}>Close</button></p>
      </div>}
    </dialog>
  )
}
