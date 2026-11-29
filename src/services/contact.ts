import { supabase } from '../lib/supabase'
export interface ContactInput { full_name: string; email: string; subject: string; message: string; website?: string }
export function validateContact(v: ContactInput): Partial<Record<keyof ContactInput, string>> {
  const e: Partial<Record<keyof ContactInput, string>> = {}
  if (v.full_name.trim().length < 2) e.full_name = 'Enter your name (at least 2 characters).'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (v.subject.trim().length < 3) e.subject = 'Enter a subject (at least 3 characters).'
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters.'
  return e
}
export async function sendMessage(v: ContactInput) {
  if (v.website) return // honeypot filled: silently drop bots
  if (!supabase) throw new Error('The contact form is not configured yet.')
  const { error } = await supabase.from('contact_messages').insert({
    full_name: v.full_name.trim(), email: v.email.trim(), subject: v.subject.trim(), message: v.message.trim(),
  })
  if (error) throw new Error('Could not send your message. Please try again later.')
}
