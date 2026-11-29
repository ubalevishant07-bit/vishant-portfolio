import { useEffect, useState } from 'react'
import { Github, Linkedin, Instagram, Facebook, Twitter, Youtube, Mail, Globe, Send, MessageCircle, Link as LinkIcon, type LucideIcon } from 'lucide-react'
import { fetchSocialLinks } from '../../services/social'
import { safeUrl } from '../../lib/url'
import type { SocialLink } from '../../types'

const ICONS: Record<string, LucideIcon> = {
  github: Github, linkedin: Linkedin, instagram: Instagram, facebook: Facebook, x: Twitter, youtube: Youtube,
  email: Mail, website: Globe, telegram: Send, whatsapp: MessageCircle,
}
const NAMES: Record<string, string> = { x: 'X', devto: 'Dev.to', leetcode: 'LeetCode', hackerrank: 'HackerRank', stackoverflow: 'Stack Overflow' }
const nameOf = (l: SocialLink) => l.label || NAMES[l.platform] || l.platform.charAt(0).toUpperCase() + l.platform.slice(1)

/** Renders nothing if there are no enabled, valid links. */
export function SocialLinks({ variant = 'icons' }: { variant?: 'icons' | 'list' }) {
  const [links, setLinks] = useState<SocialLink[]>([])
  useEffect(() => { fetchSocialLinks().then(setLinks).catch(() => setLinks([])) }, [])
  if (!links.length) return null
  return (
    <ul className={`social social--${variant}`}>
      {links.map(l => {
        const href = safeUrl(l.url)!
        const Icon = ICONS[l.icon || l.platform] || LinkIcon
        const external = href.startsWith('https:')
        return (
          <li key={l.id}>
            <a href={href} aria-label={nameOf(l)} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <Icon size={18} aria-hidden="true" />
              {variant === 'list' && <span>{nameOf(l)}</span>}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
