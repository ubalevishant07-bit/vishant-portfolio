const SAFE = new Set(['https:', 'mailto:'])
/** Returns a normalized safe URL, or null if invalid or using an unsafe scheme. */
export function safeUrl(input: string): string | null {
  const v = input.trim()
  if (!v) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : v.includes('@') && !v.includes('/') ? `mailto:${v}` : `https://${v}`
  try {
    const u = new URL(withScheme)
    if (!SAFE.has(u.protocol)) return null
    if (u.protocol === 'https:' && !u.hostname.includes('.')) return null
    return u.toString()
  } catch { return null }
}
