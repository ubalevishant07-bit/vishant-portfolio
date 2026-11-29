import { useState, type FormEvent } from 'react'
import { SocialLinks } from '../../components/common/SocialLinks'
import { sendMessage, validateContact, type ContactInput } from '../../services/contact'

const empty: ContactInput = { full_name: '', email: '', subject: '', message: '', website: '' }
export default function Contact() {
  const [v, setV] = useState(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errs = validateContact(v); setErrors(errs)
    if (Object.keys(errs).length) return
    setState('sending')
    try { await sendMessage(v); setState('sent'); setV(empty) }
    catch (err) { setMsg((err as Error).message); setState('error') }
  }
  const field = (k: Exclude<keyof ContactInput, 'website'>, label: string, area = false) => (
    <label>{label}
      {area ? <textarea rows={6} value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={`${k}-e`} />
            : <input value={v[k]} type={k === 'email' ? 'email' : 'text'} onChange={e => setV({ ...v, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={`${k}-e`} />}
      <span id={`${k}-e`} className="form-error">{errors[k]}</span>
    </label>
  )
  return (
    <section className="page">
      <h1>Get in touch</h1>
      <form onSubmit={submit} noValidate className="contact-form">
        {field('full_name', 'Full name')}{field('email', 'Email address')}{field('subject', 'Subject')}{field('message', 'Message', true)}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={v.website} onChange={e => setV({ ...v, website: e.target.value })} />
        <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
        {state === 'sent' && <p role="status">Message sent. I will reply to the email you provided.</p>}
        {state === 'error' && <p role="alert" className="form-error">{msg}</p>}
      </form>
      <SocialLinks variant="list" />
    </section>
  )
}
