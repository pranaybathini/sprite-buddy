'use client'
import { BuddyLab, SpriteBuddy } from 'sprite-buddy/react'

/** The real settings page, with the floating buddy it configures. */
export function LabClient() {
  return (
    <>
      <BuddyLab pets="/pets/index.json" lines="/site-lines.json" searchIndex="/search-index.json" />
      <SpriteBuddy pets="/pets/index.json" lines="/site-lines.json" searchIndex="/search-index.json" />
    </>
  )
}
