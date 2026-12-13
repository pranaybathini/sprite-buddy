'use client'
import { usePathname } from 'next/navigation'
import { SpriteBuddy } from 'sprite-buddy/react'

/** The settings page shows its own buddy, so the floating one steps aside there. */
export function BuddyRoot() {
  const path = usePathname()
  // Pages that already show live buddies of their own stay free of a second one.
  if (!['/docs', '/blog', '/roadmap'].some((p) => path === p || path.startsWith(`${p}/`))) return null
  return <SpriteBuddy pets="/pets/index.json" lines="/site-lines.json" labUrl="/lab" searchIndex="/search-index.json" />
}
