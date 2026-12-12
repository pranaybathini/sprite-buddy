'use client'
import { usePathname } from 'next/navigation'
import { SpriteBuddy } from 'sprite-buddy/react'

/** Routes that show their own buddies, so the floating one steps aside. */
const OWN = ['/playground', '/examples', '/lab']

/** The site's own floating buddy. This whole site is the demo. */
export function BuddyRoot() {
  const path = usePathname()
  if (OWN.some((p) => path === p || path.startsWith(`${p}/`))) return null
  return <SpriteBuddy pets="/pets/index.json" lines="/site-lines.json" labUrl="/lab" searchIndex="/search-index.json" />
}
