import type { Metadata } from 'next'
import Link from 'next/link'
import { docs } from '@/lib/content'

export const metadata: Metadata = { title: 'Docs', description: 'How to install Sprite Buddy and every attribute and setting it offers.' }

export default function Page() {
  return (
    <>
      <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-tight">Documentation</h1>
      <p className="mt-4 max-w-[56ch] text-lg leading-8 text-fg-muted">
        Everything is a plain element with attributes, so most of these pages are short. Start with getting started and open the playground when you want to see an option working.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {docs().map((d) => (
          <li key={d.slug}>
            <Link href={`/docs/${d.slug}`} className="grid h-full content-start gap-2 rounded-3xl border border-line bg-surface p-6 transition-transform duration-200 ease-calm hover:-translate-y-0.5">
              <span className="font-display text-xl font-bold tracking-tight">{d.title}</span>
              <span className="leading-7 text-fg-muted">{d.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
