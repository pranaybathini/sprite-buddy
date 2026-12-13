import type { Metadata } from 'next'
import { LabClient } from '@/components/LabClient'

export const metadata: Metadata = {
  title: 'Settings page',
  description: 'The page every visitor gets. Preview every animation, pick a buddy or upload your own spritesheet and edit what it says.',
}

export default function Page() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-[760px]">
        <p className="pixel text-sm text-accent">Settings page</p>
        <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.02] font-bold tracking-tight">The page your visitors get.</h1>
        <p className="mt-4 mb-10 text-lg leading-8 text-fg-muted">Adding the lab element to any page gives visitors this. They can preview every animation and pick a buddy or drop in a spritesheet of their own. Whatever they change stays in their browser.</p>
      </div>
      <LabClient />
    </section>
  )
}
