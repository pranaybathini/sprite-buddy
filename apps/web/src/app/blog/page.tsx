import type { Metadata } from 'next'
import Link from 'next/link'
import { posts } from '@/lib/content'

export const metadata: Metadata = { title: 'Blog', description: 'Short posts about one Sprite Buddy feature each.' }

export default function Page() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-tight">Blog</h1>
      <p className="mt-4 max-w-[56ch] text-lg leading-8 text-fg-muted">One feature at a time and what it is good for.</p>
      <ul className="mt-12 grid gap-4">
        {posts().map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="grid gap-2 rounded-3xl border border-line bg-surface p-7 transition-transform duration-200 ease-calm hover:-translate-y-0.5">
              <span className="text-sm text-fg-subtle">{p.date}</span>
              <span className="font-display text-2xl font-bold tracking-tight">{p.title}</span>
              <span className="leading-7 text-fg-muted">{p.description}</span>
            </Link>
          </li>
        ))}
        <li>
          <a href="https://pranaybathini.com/blog/add-codex-pet-to-your-website" rel="noopener" className="grid gap-2 rounded-3xl border border-line bg-surface p-7 transition-transform duration-200 ease-calm hover:-translate-y-0.5">
            <span className="text-sm text-fg-subtle">On pranaybathini.com</span>
            <span className="font-display text-2xl font-bold tracking-tight">Add a Codex pet to your website</span>
            <span className="leading-7 text-fg-muted">The story of making a pet and putting it on a personal site.</span>
          </a>
        </li>
      </ul>
    </section>
  )
}
