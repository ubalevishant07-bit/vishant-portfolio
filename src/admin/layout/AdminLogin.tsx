import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)

  const nav = useNavigate()
  const loc = useLocation()
  const { session, isAdmin } = useAuth()
  const state = loc.state as { from?: string; notice?: string } | null
  const from = state?.from || '/admin'

  if (session && isAdmin) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')

    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setBusy(true)

    if (forgot) {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}/admin/reset-password` }
      )

      setBusy(false)

      if (error) {
        setError(`RESET ERROR: ${error.message}`)
        return
      }

      setInfo('If that email belongs to an account, a reset link has been sent. Check your inbox.')
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    setBusy(false)

    if (error) {
      setError(`LOGIN ERROR: ${error.message}`)
      return
    }

    nav(from, { replace: true })
  }

  return (
    <section className="page" style={{ maxWidth: '28rem' }}>
      <h1>{forgot ? 'Reset password' : 'Admin sign in'}</h1>

      {state?.notice && !forgot && <p role="status">{state.notice}</p>}

      <form onSubmit={submit} className="admin-form">
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>

        {!forgot && (
          <label>
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>
        )}

        {error && <p role="alert" className="form-error">{error}</p>}
        {info && <p role="status">{info}</p>}

        <button className="btn" disabled={busy}>
          {busy ? 'Please wait...' : forgot ? 'Send reset link' : 'Sign in'}
        </button>

        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setForgot(f => !f)
            setError('')
            setInfo('')
          }}
        >
          {forgot ? 'Back to sign in' : 'Forgot password?'}
        </button>
      </form>
    </section>
  )
}

