import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const isConfigured = Boolean(url && key)

// Captured BEFORE the client initialises: supabase-js consumes and clears the recovery tokens in the URL,
// so the reset page needs this snapshot to tell "opened from a recovery email" from "just navigated here".
const h = new URLSearchParams(typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '')
export const recoveryAtLoad = {
  isRecovery: h.get('type') === 'recovery' && !!h.get('access_token'),
  error: h.get('error_description') || (h.get('error_code') ? 'The recovery link is invalid or has expired.' : ''),
}

// Null when not configured: callers must show a setup notice, never fake data.
export const supabase = isConfigured ? createClient(url!, key!) : null
