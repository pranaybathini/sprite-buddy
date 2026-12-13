import type { Metadata } from 'next'
import { Playground } from '@/components/Playground'

export const metadata: Metadata = {
  title: 'Playground',
  description: 'Pick a buddy and choose what visitors can do. A real page with a real draggable buddy updates as you go, and the code is ready to copy.',
}

export default function Page() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-10 max-w-3xl">
        <p className="pixel text-sm text-accent">Playground</p>
        <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.02] font-bold tracking-tight">Build your buddy, then copy the code.</h1>
        <p className="mt-4 text-lg leading-8 text-fg-muted">Work down the list on the left. The page on the right is a real website with the real buddy on it, so you can drag it and click it and open its menu.</p>
      </div>
      <Playground />
    </section>
  )
}
