import { supabase } from '../lib/supabase'
import { safeUrl } from '../lib/url'
import type { SocialLink } from '../types'

/** Single source for footer, home, contact, about and resume. */
export async function fetchSocialLinks(opts: { resumeOnly?: boolean } = {}): Promise<SocialLink[]> {
  if (!supabase) return []
  let q = supabase.from('social_links').select('*').eq('enabled', true).order('sort_order')
  if (opts.resumeOnly) q = q.eq('in_resume', true)
  const { data, error } = await q
  if (error) throw error
  return (data as SocialLink[]).filter(l => safeUrl(l.url))
}

export type SocialInput = Pick<SocialLink, 'platform' | 'label' | 'url' | 'icon' | 'enabled' | 'in_resume'>

export async function saveSocialLink(input: SocialInput, id?: string) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const url = safeUrl(input.url)
  if (!url) throw new Error('Enter a valid https:// or mailto: address.')
  const row = { ...input, url }
  const { error } = id ? await supabase.from('social_links').update(row).eq('id', id)
                       : await supabase.from('social_links').insert(row)
  if (error) throw error
}
export async function deleteSocialLink(id: string) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('social_links').delete().eq('id', id)
  if (error) throw error
}
export async function reorderSocialLinks(ids: string[]) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const results = await Promise.all(ids.map((id, i) => supabase!.from('social_links').update({ sort_order: i }).eq('id', id)))
  const failed = results.find(r => r.error)
  if (failed?.error) throw failed.error
}
