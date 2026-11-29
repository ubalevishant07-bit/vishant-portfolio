import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { supabase, recoveryAtLoad } from '../../lib/supabase'

type Phase = 'checking' | 'ready' | 'invalid'
export function validatePassword(pw: string, confirm: string): string {
  if (pw.length < 10) return 'Use at least 10 characters.'
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number.'
  if (pw !== confirm) return 'The two passwords do not match.'
  return ''
}

/** Public route (no admin guard). Changing the password requires a recovery session from the emailed link. */
export default function ResetPassword() {
  const nav = useNavigate()
  const [phase, setPhase] = useState<Phase>('checking')
  const [pw, setPw] = useState(''); const [confirm, setConfirm] = useState(''); const [show, setShow] = useState(false)
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) { setPhase('invalid'); return }
    if (recoveryAtLoad.error) { setError(recoveryAtLoad.error); setPhase('invalid'); return }
    let done = false
    const ok = () => { if (!done) { done = true; setPhase('ready') } }
    const { data: sub } = supabase.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') ok() })
    // The event can fire before this component mounts, so also accept: link carried recovery tokens AND a session exists.
    supabase.auth.getSession().then(({ data }) => { if (data.session && recoveryAtLoad.isRecovery) ok() })
    const timer = setTimeout(() => { if (!done) { done = true; setPhase('invalid') } }, 4000)
    return () => { clearTimeout(timer); sub.subscription.unsubscribe() }
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault(); setError('')
    const msg = validatePassword(pw, confirm)
    if (msg) return setError(msg)
    setBusy(true)
    const { error } = await supabase!.auth.updateUser({ password: pw })
    if (error) { setBusy(false); return setError(/session|expired|jwt/i.test(error.message) ? 'The recovery session has expired. Request a new link.' : error.message) }
    await supabase!.auth.signOut() // force a fresh sign-in with the new password
    nav('/admin/login', { replace: true, state: { notice: 'Password updated. Sign in with your new password.' } })
  }

  if (phase === 'checking') return <p className="page" role="status">Verifying recovery link…</p>
  if (phase === 'invalid') return (
    <section className="page" style={{ maxWidth: '28rem' }}>
      <h1>Link not valid</h1>
      <p role="alert" className="form-error">{error || 'This password recovery link is missing, invalid or has expired.'}</p>
      <p><Link className="btn" to="/admin/login">Back to sign in</Link></p>
    </section>
  )
  return (
    <section className="page" style={{ maxWidth: '28rem' }}>
      <h1>Set a new password</h1>
      <form onSubmit={submit} className="admin-form" noValidate>
        <label>New password<input type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} /></label>
        <label>Confirm new password<input type={show ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} /></label>
        <button type="button" className="link-btn" onClick={() => setShow(s => !s)} aria-pressed={show}>{show ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />} {show ? 'Hide' : 'Show'} passwords</button>
        <small className="muted">At least 10 characters, with a letter and a number.</small>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </section>
  )
}
