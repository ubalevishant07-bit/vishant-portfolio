import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
/** Loads rows from a table. RLS already limits public reads to published/visible content. */
export function useRows<T = any>(table: string, order = 'sort_order', asc = true) {
  const [rows, setRows] = useState<T[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) { setRows([]); setError('Backend not connected. Add your Supabase keys to .env.'); return }
    let live = true
    supabase.from(table).select('*').order(order, { ascending: asc, nullsFirst: false }).then(({ data, error }) => {
      if (!live) return
      if (error) setError('Could not load content.')
      setRows((data as T[]) ?? [])
    })
    return () => { live = false }
  }, [table, order, asc])
  return { rows, error }
}
