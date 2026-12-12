import Link from 'next/link'
import { site } from '@/lib/site'
import { Logo } from './Logo'

const LINKS = [
  { href: '/playground', label: 'Playground' },
  { href: '/examples', label: 'Examples' },
  { href: '/docs', label: 'Docs' },
  { href: '/blog', label: 'Blog' },
]

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-6 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <Logo size={30} />
          <span className="hidden whitespace-nowrap min-[460px]:inline">Sprite Buddy</span>
        </Link>
        <ul className="ml-auto flex items-center gap-0.5 text-sm text-fg-muted sm:gap-1">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="rounded-full px-2 py-2 text-[13px] transition-colors hover:bg-surface-2 hover:text-fg sm:px-4 sm:text-sm">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={site.githubUrl}
          rel="noopener"
          className="hidden h-10 items-center rounded-full bg-fg px-5 text-sm font-medium text-bg transition-transform duration-200 ease-calm hover:-translate-y-px active:translate-y-px md:inline-flex"
        >
          GitHub
        </a>
      </nav>
    </header>
  )
}
