import Link from 'next/link'
import { docs } from '@/lib/content'

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const list = docs()
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:py-16">
      <nav aria-label="Docs" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-sm font-semibold">Documentation</p>
        <ul className="flex gap-1 overflow-x-auto pb-2 lg:grid lg:gap-0.5 lg:overflow-visible lg:pb-0">
          {list.map((d) => (
            <li key={d.slug} className="shrink-0">
              <Link href={`/docs/${d.slug}`} className="block rounded-full px-3.5 py-2 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg lg:rounded-xl">
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
