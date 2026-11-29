import { supabase } from '../lib/supabase'
const MAX = 10 * 1024 * 1024
const OK = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
/** Uploads to the 'portfolio' bucket (admin-only write via storage RLS) and returns the public URL. */
export async function uploadFile(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!OK.includes(file.type)) throw new Error('Use a PNG, JPG, WebP, GIF or PDF file.')
  if (file.size > MAX) throw new Error('File is larger than 10 MB.')
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${folder}/${crypto.randomUUID()}-${safe}`
  const { error } = await supabase.storage.from('portfolio').upload(path, file, { contentType: file.type })
  if (error) throw error
  return supabase.storage.from('portfolio').getPublicUrl(path).data.publicUrl
}
