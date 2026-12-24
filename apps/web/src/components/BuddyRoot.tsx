'use client'
import { usePathname } from 'next/navigation'
import { SpriteBuddy } from 'sprite-buddy/react'

/** The chat on this site: prepared answers from this site's own function, so there is no model and no key. */
export const SITE_CHAT = {
  chatUrl: '/api/chat',
  chatGreeting: 'Hi! Ask me about Sprite Buddy. My answers here are written in advance, so there is no AI behind them.',
  chatSuggestions: ['How do I install you?', 'Can my site have this chat?', 'Show me the anime buddies'],
} as const

/** The settings page shows its own buddy, so the floating one steps aside there. */
export function BuddyRoot() {
  const path = usePathname()
  // Pages that already show live buddies of their own stay free of a second one.
  if (!['/docs', '/blog', '/roadmap'].some((p) => path === p || path.startsWith(`${p}/`))) return null
  return <SpriteBuddy pets="/pets/index.json" lines="/site-lines.json" labUrl="/lab" searchIndex="/search-index.json" {...SITE_CHAT} />
}
