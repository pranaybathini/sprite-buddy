import type { Metadata } from 'next'
import { Playground } from '@/components/Playground'

export const metadata: Metadata = {
  title: 'Playground',
  description: 'Change the pet and its size and what visitors can do, then copy the HTML or React code.',
}

export default function Page() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-10 max-w-3xl">
        <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-tight">Playground</h1>
        <p className="mt-4 text-lg leading-8 text-fg-muted">
          Change the options on the left and the buddy on the right follows. The code below the page is always what you would paste into your own site.
        </p>
      </div>
      <Playground />
    </section>
  )
}
