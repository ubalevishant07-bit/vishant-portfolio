import type { ReactNode } from 'react'
export function Status({ rows, error, empty, children }: { rows: unknown[] | null; error?: string; empty: string; children: ReactNode }) {
  if (rows === null) return <p role="status" className="muted">Loading…</p>
  return <>{error && <p role="alert" className="form-error">{error}</p>}{rows.length === 0 && !error ? <p className="empty">{empty}</p> : children}</>
}
export const PageHead = ({ title, intro }: { title: string; intro?: string }) => (
  <header className="page-head"><h1>{title}</h1>{intro && <p className="lead">{intro}</p>}</header>
)
