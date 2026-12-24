import Link from 'next/link'
import { site } from '@/lib/site'
import { Logo } from './Logo'
import { ThemeSwitch } from './ThemeSwitch'

const COLS = [
  {
    title: 'Try it',
    links: [
      ['/playground', 'Playground'],
      ['/examples', 'Example sites'],
      ['/lab', 'Settings page'],
      ['/roadmap', 'What is new'],
    ],
  },
  {
    title: 'Learn',
    links: [
      ['/docs/what-is-sprite-buddy', 'What is Sprite Buddy'],
      ['/docs/getting-started', 'Getting started'],
      ['/docs/chat', 'Chat'],
      ['/docs/page-search', 'Page search'],
      ['/docs/attributes', 'Attributes and methods'],
      ['/blog', 'Blog'],
    ],
  },
]
const EXTERNAL = [
  [site.githubUrl, 'GitHub'],
  [site.npmUrl, 'npm'],
  [`${site.githubUrl}/blob/main/CHANGELOG.md`, 'Changelog'],
  [`${site.githubUrl}/issues`, 'Request a feature'],
  [site.atlasUrl, 'Journey Atlas'],
  [site.supportUrl, 'Support the project'],
]

export function Footer() {
  return (
    <footer className="mt-28 border-t-2 border-edge bg-surface">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-5">
          <Link href="/" className="flex w-fit items-center gap-2.5 font-display text-xl font-bold">
            <Logo size={30} />
            Sprite Buddy
          </Link>
          <p className="max-w-[38ch] leading-7 text-fg-muted">
            An animated buddy for any website that answers questions and finds pages. A personal project by{' '}
            <a href={site.homeUrl} target="_blank" rel="noopener noreferrer" className="link text-fg">
              {site.homeHost}
            </a>
            , free and open source under the MIT licence.
          </p>
          <ThemeSwitch className="w-fit" />
        </div>
        {COLS.map((c) => (
          <div key={c.title} className="grid content-start gap-3">
            <p className="pixel text-xs text-fg-subtle">{c.title}</p>
            {c.links.map(([href, label]) => (
              <Link key={href} href={href!} className="text-fg-muted transition-colors hover:text-fg">
                {label}
              </Link>
            ))}
          </div>
        ))}
        <div className="grid content-start gap-3">
          <p className="pixel text-xs text-fg-subtle">Project</p>
          {EXTERNAL.map(([href, label]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="text-fg-muted transition-colors hover:text-fg">
              {label}
            </a>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-fg-subtle sm:px-6 md:flex-row md:justify-between">
          <p>Blip and Ember are original to this project and released as CC0. Hana, Sora and Luna are original to this project too and live on this website only.</p>
          <p>Sprite Buddy reads the pet format used by OpenAI&apos;s Codex. It is an independent project and not affiliated with OpenAI.</p>
        </div>
      </div>
    </footer>
  )
}
