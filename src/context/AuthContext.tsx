import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthState { session: Session | null; isAdmin: boolean; loading: boolean; signOut: () => Promise<void> }
const Ctx = createContext<AuthState>({ session: null, isAdmin: false, loading: true, signOut: async () => {} })
export const useAuth = () => useContext(Ctx)

/** isAdmin comes from the server-side is_admin() function (same check RLS uses). UI gating is convenience only. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let active = true
    const check = async (s: Session | null) => {
      if (!s) { if (active) { setSession(null); setIsAdmin(false); setLoading(false) } return }
      const { data } = await supabase!.rpc('is_admin')
      if (active) { setSession(s); setIsAdmin(data === true); setLoading(false) }
    }
    supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { check(s) })
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [])

  return <Ctx.Provider value={{ session, isAdmin, loading, signOut: async () => { await supabase?.auth.signOut() } }}>{children}</Ctx.Provider>
}
