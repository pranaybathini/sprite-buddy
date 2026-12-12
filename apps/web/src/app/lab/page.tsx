import type { Metadata } from 'next'
import { LabClient } from '@/components/LabClient'

export const metadata: Metadata = {
  title: 'Settings page',
  description: 'The settings page every visitor gets. Pick a pet, upload your own spritesheet and edit what it says.',
}

export default function Page() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-[760px]">
        <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-tight">Buddy settings</h1>
        <p className="mt-4 mb-10 text-lg leading-8 text-fg-muted">
          This is the page your visitors get when you add the lab element. They can preview every animation and pick a pet or drop in a spritesheet of their own.
          Everything they change stays in their browser.
        </p>
      </div>
      <LabClient />
    </section>
  )
}
