'use client'
import { BuddyLab, SpriteBuddy } from 'sprite-buddy/react'
import { SITE_CHAT } from './BuddyRoot'

/** The real settings page, with the floating buddy it configures. */
export function LabClient() {
  return (
    <>
      <BuddyLab pets="/pets/index.json" lines="/site-lines.json" searchIndex="/search-index.json" chatUrl={SITE_CHAT.chatUrl} />
      <SpriteBuddy pets="/pets/index.json" lines="/site-lines.json" searchIndex="/search-index.json" {...SITE_CHAT} />
    </>
  )
}
