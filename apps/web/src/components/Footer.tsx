import Link from 'next/link'
import { site } from '@/lib/site'
import { Logo } from './Logo'

const COLS = [
  {
    title: 'Product',
    links: [
      ['/playground', 'Playground'],
      ['/examples', 'Examples'],
      ['/lab', 'Settings page'],
      ['/blog', 'Blog'],
    ],
  },
  {
    title: 'Docs',
    links: [
      ['/docs/getting-started', 'Getting started'],
      ['/docs/attributes', 'Attributes and methods'],
      ['/docs/theming', 'Theming'],
      ['/docs/pet-format', 'Pet format'],
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-5">
          <Link href="/" className="flex w-fit items-center gap-2.5 font-display text-xl font-bold">
            <Logo size={28} />
            Sprite Buddy
          </Link>
          <p className="max-w-[38ch] text-fg-muted">
            An animated pet for any website. A personal project by{' '}
            <a href={site.homeUrl} className="text-fg underline decoration-accent decoration-2 underline-offset-4">
              {site.homeHost}
            </a>
            , free and open source under the MIT licence.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title} className="grid content-start gap-3.5">
            <p className="text-sm font-semibold text-fg">{c.title}</p>
            {c.links.map(([href, label]) => (
              <Link key={href} href={href} className="text-fg-muted transition-colors hover:text-fg">
                {label}
              </Link>
            ))}
          </div>
        ))}
        <div className="grid content-start gap-3.5">
          <p className="text-sm font-semibold text-fg">Project</p>
          {[
            [site.githubUrl, 'GitHub'],
            [site.npmUrl, 'npm'],
            [`${site.githubUrl}/blob/main/CHANGELOG.md`, 'Changelog'],
            [`${site.githubUrl}/issues`, 'Request a feature'],
            [site.supportUrl, 'Support the project'],
          ].map(([href, label]) => (
            <a key={href} href={href} rel="noopener" className="text-fg-muted transition-colors hover:text-fg">
              {label}
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-fg-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Blip and Ember are original to this project and released as CC0. No other pets are included.</p>
          <p>Sprite Buddy reads the pet format used by OpenAI&apos;s Codex. It is an independent project, not affiliated with OpenAI.</p>
        </div>
      </div>
    </footer>
  )
}
