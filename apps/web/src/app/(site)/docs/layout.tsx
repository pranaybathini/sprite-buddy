import Link from 'next/link'
import { docGroups } from '@/lib/content'

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16 lg:py-16">
      <nav aria-label="Docs" className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
        {docGroups().map((g) => (
          <div key={g.name} className="mb-6">
            <p className="pixel mb-2 text-xs text-fg-subtle">{g.name}</p>
            <ul className="grid gap-0.5">
              {g.items.map((d) => (
                <li key={d.slug}>
                  <Link href={`/docs/${d.slug}`} className="block rounded-lg px-3 py-1.5 text-sm text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg">
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
