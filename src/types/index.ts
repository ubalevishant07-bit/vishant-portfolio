export interface SocialLink {
  id: string; platform: string; label: string | null; url: string
  icon: string | null; enabled: boolean; in_resume: boolean; sort_order: number
}
export const PLATFORMS = ['linkedin','github','instagram','facebook','x','youtube','discord','telegram','whatsapp','email','website','medium','devto','leetcode','hackerrank','stackoverflow','behance','dribbble','pinterest','reddit','custom'] as const
export type Platform = typeof PLATFORMS[number]
