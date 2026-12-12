import Link from 'next/link'
import { CopyCommand } from '@/components/CopyCommand'
import { InstallTabs } from '@/components/InstallTabs'
import { JsonLd } from '@/components/JsonLd'
import { StateGrid } from '@/components/StateGrid'
import { INSTALL, site } from '@/lib/site'

const VISITORS = [
  ['Drag it anywhere', 'Visitors move the pet with the mouse or the arrow keys. Alt and H hides it and brings it back.'],
  ['Hear it talk', 'Give each page a few lines and the pet says one of them. Visitors can rewrite the lines in their own browser.'],
  ['Pick their own pet', 'The settings page lets every visitor choose a pet or upload a spritesheet of their own.'],
  ['Search the site', 'Ctrl or Cmd and K opens a page search built from your links or a sitemap you already have.'],
]

const USES = [
  ['Personality on a portfolio or blog', 'A remark per page keeps a personal site from feeling like a template.', '/examples#portfolio'],
  ['A docs-site helper', 'Search only, no chatter. The buddy becomes a quiet command palette.', '/examples#docs'],
  ['Onboarding tips in a product', 'Lines tied to paths such as /billing say where the invoices are.', '/examples#onboarding'],
  ['A brand mascot', 'Match it to your colours with CSS properties and parts.', '/examples#brand'],
  ['Settings of your own', 'Add switches and choices that show up in the menu and the lab.', '/examples#settings'],
  ['Almost nothing at all', 'Keep only the size buttons and turn every other part off.', '/examples#minimal'],
]

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: site.name,
          description: site.description,
          codeRepository: site.githubUrl,
          programmingLanguage: 'TypeScript',
          license: 'https://opensource.org/licenses/MIT',
          author: { '@type': 'Person', name: 'Pranay Bathini', url: site.homeUrl },
        }}
      />

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24 lg:pb-28">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm font-medium text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Open source, MIT, version {site.version}
          </p>
          <h1 className="font-display text-[clamp(2.7rem,6.4vw,5.2rem)] leading-[0.98] font-bold tracking-tight">
            An animated pet for any website.
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-8 text-fg-muted">
            Sprite Buddy is a small npm package that puts a pet in the corner of your page. Visitors can drag it and hear it talk and pick their own pet on a
            settings page. It also plays pets made for Codex with no conversion. The one-file build is about 30 KB gzipped and has no runtime dependencies.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/playground"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-7 font-medium text-accent-fg transition-[transform,background-color] duration-200 ease-calm hover:-translate-y-px hover:bg-accent-hover active:translate-y-px"
            >
              Open the playground
            </Link>
            <CopyCommand command={INSTALL} className="sm:w-80" />
          </div>
          <p className="mt-5 text-sm text-fg-subtle">The pet in the corner of this page is the real package. Drag it and open its menu.</p>
        </div>
        <StateGrid />
      </section>

      {/* Setup */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold tracking-tight">Set up in one command.</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-8 text-fg-muted">
            The init command copies a sample pet and creates a settings page. It adds the buddy to your layout after showing you the lines and asking, and
            the dry run flag shows what it would do without touching a file. Prefer to wire it up yourself and every framework works with a plain element.
          </p>
          <Link href="/docs/getting-started" className="mt-6 inline-flex font-medium underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
            Read the getting started guide
          </Link>
        </div>
        <InstallTabs />
      </section>

      {/* Visitors */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="max-w-3xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold tracking-tight">
          Your visitors get a pet they can make their own.
        </h2>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VISITORS.map(([title, body]) => (
            <li key={title} className="rounded-3xl border border-line bg-surface p-6 transition-transform duration-200 ease-calm hover:-translate-y-0.5">
              <h3 className="font-display text-xl font-bold tracking-tight">{title}</h3>
              <p className="mt-3 leading-7 text-fg-muted">{body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/lab"
            className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium ring-1 ring-line transition-[transform,background-color] duration-200 ease-calm hover:-translate-y-px hover:bg-surface active:translate-y-px"
          >
            Try the settings page
          </Link>
          <Link
            href="/examples"
            className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium ring-1 ring-line transition-[transform,background-color] duration-200 ease-calm hover:-translate-y-px hover:bg-surface active:translate-y-px"
          >
            See six live examples
          </Link>
        </div>
      </section>

      {/* Uses */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="max-w-3xl font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold tracking-tight">
          Sites that use a buddy in six different ways.
        </h2>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-line sm:grid-cols-2 lg:grid-cols-3">
          {USES.map(([title, body, href]) => (
            <li key={title} className="bg-surface">
              <Link href={href!} className="group grid h-full content-start gap-3 p-7 transition-colors hover:bg-bg">
                <h3 className="font-display text-xl font-bold tracking-tight">{title}</h3>
                <p className="leading-7 text-fg-muted">{body}</p>
                <span className="text-sm font-medium text-accent underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] group-hover:decoration-accent">
                  Open the example
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Small and private */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <h2 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] font-bold tracking-tight">Small enough to forget it is there.</h2>
        <ul className="grid gap-6 text-lg leading-8 text-fg-muted">
          <li>
            <strong className="text-fg">No runtime dependencies.</strong> The one-file browser build is about 30 KB gzipped and runs under a strict content
            security policy with no inline styles.
          </li>
          <li>
            <strong className="text-fg">Private by design.</strong> What a visitor chooses and any pet they upload stay in their own browser. Nothing is sent
            anywhere because there is no server.
          </li>
          <li>
            <strong className="text-fg">Kind to motion.</strong> It respects reduced motion settings and every control works from the keyboard.
          </li>
        </ul>
      </section>

      {/* Close */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6">
        <div className="rounded-[2rem] bg-accent px-6 py-14 text-center text-accent-fg sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-3xl font-display text-[clamp(2rem,4.6vw,3.8rem)] leading-[1.03] font-bold tracking-tight">
            Which pet would you put on your site?
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-lg leading-8 text-accent-fg/85">
            Install it in a minute and open an issue on GitHub if something is missing. Feature requests are very welcome.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/docs/getting-started"
              className="inline-flex h-12 items-center justify-center rounded-full bg-bg px-7 font-medium text-fg transition-transform duration-200 ease-calm hover:-translate-y-px active:translate-y-px"
            >
              Get started
            </Link>
            <a
              href={site.githubUrl}
              rel="noopener"
              className="inline-flex h-12 items-center justify-center rounded-full px-7 font-medium ring-1 ring-white/40 transition-[transform,background-color] duration-200 ease-calm hover:-translate-y-px hover:bg-white/10 active:translate-y-px"
            >
              Star it on GitHub
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
