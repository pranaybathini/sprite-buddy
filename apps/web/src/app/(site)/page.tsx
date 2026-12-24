import Link from 'next/link'
import { BrowserFrame } from '@/components/BrowserFrame'
import { CopyCommand } from '@/components/CopyCommand'
import { InstallTabs } from '@/components/InstallTabs'
import { JsonLd } from '@/components/JsonLd'
import { StateStrip } from '@/components/StateStrip'
import { INSTALL, site } from '@/lib/site'

const VISITORS = [
  ['Drag it anywhere', 'Pick it up with the mouse or move it with the arrow keys. Alt and H hides it and brings it back.'],
  ['Hear it talk', 'You write a few lines for each page. The buddy says one of them, and visitors can rewrite the lines in their own browser.'],
  ['Ask it something', 'Turn on the chat and the buddy answers in speech bubbles. The answers can come from an AI model or from a list you wrote.'],
  ['Choose their own buddy', 'The settings page lets every visitor switch buddies or upload a spritesheet they made.'],
  ['Find any page', 'Ctrl or Cmd and K opens a search made from your links or a sitemap you already have.'],
]
const EXAMPLES = [
  ['chat', 'A shop that answers questions'],
  ['portfolio', 'A portfolio that answers'],
  ['docs', 'A docs site with search'],
  ['onboarding', 'Tips inside a product'],
  ['brand', 'A brand mascot'],
  ['settings', 'Settings of your own'],
]

export default function Home() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: site.name, description: site.description, codeRepository: site.githubUrl, programmingLanguage: 'TypeScript', license: 'https://opensource.org/licenses/MIT', author: { '@type': 'Person', name: 'Pranay Bathini', url: site.homeUrl } }} />

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:pt-20 lg:pb-28">
        <div className="min-w-0">
          <p className="pixel inline-block rounded-md border-2 border-edge bg-pop-soft px-3 py-1 text-xs">Open source · MIT · v{site.version}</p>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[0.96] font-bold tracking-tight">A little buddy for your website.</h1>
          <p className="mt-6 max-w-[48ch] text-lg leading-8 text-fg-muted">Sprite Buddy is an npm package that adds an animated companion to the corner of any page. Visitors can drag it, chat with it and pick their own buddy. It also plays pets made for Codex without any conversion.</p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link href="/playground" className="btn">Build yours in the playground</Link>
            <CopyCommand command={INSTALL} className="sm:w-72" />
          </div>
          <p className="mt-5 text-sm text-fg-subtle">The window is a real website. Drag the buddy around it, or press the speech bubble under it and ask something.</p>
        </div>
        <BrowserFrame url="ada.example" href="/demo/portfolio">
          <iframe src="/demo/portfolio" title="A portfolio website with a draggable Sprite Buddy" className="block h-[460px] w-full border-0 bg-white sm:h-[540px]" />
        </BrowserFrame>
      </section>

      <section className="border-y-2 border-edge bg-surface-2/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="pixel text-sm text-accent">The buddies</p>
          <h2 className="mt-2 max-w-3xl font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight">Every buddy is one image with nine rows of animation.</h2>
          <div className="mt-10"><StateStrip /></div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="min-w-0">
          <p className="pixel text-sm text-accent">Setup</p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight">One command and you are done.</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-8 text-fg-muted">The setup command copies a sample buddy and creates a settings page. It adds the buddy to your layout after showing you the lines and asking first. The dry run flag shows what it would do without touching a file.</p>
          <Link href="/docs/getting-started" className="link mt-6 inline-flex font-semibold">Read the getting started guide</Link>
        </div>
        <InstallTabs />
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="pixel text-sm text-accent">For your visitors</p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight">A buddy they can make their own.</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/lab" className="btn btn-quiet !min-h-11">Open the settings page</Link>
          </div>
        </div>
        <ol className="divide-y-2 divide-line border-y-2 border-line">
          {VISITORS.map(([t, b], i) => (
            <li key={t} className="grid grid-cols-[3rem_1fr] gap-4 py-6">
              <span className="pixel text-2xl text-pop">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight">{t}</h3>
                <p className="mt-1 leading-7 text-fg-muted">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <p className="pixel text-sm text-accent">Example sites</p>
        <h2 className="mt-2 max-w-3xl font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight">See it on different websites.</h2>
        <ul className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-3">
          {EXAMPLES.map(([id, label]) => (
            <li key={id}>
              <Link href={`/examples#${id}`} className="group block">
                <div className="sticker overflow-hidden transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/ex-${id}.webp`} alt={`The ${label} example site with a Sprite Buddy`} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
                </div>
                <p className="mt-3 font-semibold group-hover:text-accent">{label}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/examples" className="btn btn-quiet mt-10">See all seven examples</Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="sticker grid grid-cols-1 gap-8 bg-pop-soft p-8 sm:p-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="pixel text-sm text-pop">New in {site.version}</p>
            <h2 className="mt-2 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.05] font-bold tracking-tight">Your buddy can now chat.</h2>
            <p className="mt-4 max-w-[52ch] text-lg leading-8 text-fg-muted">Connect the buddy to a model of your choice, such as a free Gemini key, and visitors get real answers in its speech bubbles. Your key stays on your server. If you do not want AI, write the answers yourself. That is how the buddies on this site do it.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/docs/chat" className="btn btn-pop">Chat with Blip in the docs</Link>
              <Link href="/blog/website-chatbot-without-ai" className="btn btn-quiet">A chatbot without AI</Link>
            </div>
          </div>
          <div className="grid justify-items-center" aria-hidden>
            <div className="sticker bob max-w-[16rem] bg-surface px-4 py-3 text-sm leading-6">Where do I change my invoice colour? I can look that up for you.</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/blip.png" alt="" width={140} height={152} className="mt-3" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="pixel text-sm text-accent">Small and private</p>
            <h2 className="mt-2 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.05] font-bold tracking-tight">Small enough to forget it is there.</h2>
          </div>
          <ul className="grid gap-5 leading-8 text-fg-muted">
            <li><strong className="text-fg">No runtime dependencies.</strong> The one-file browser build is about 41 KB gzipped and works under a strict content security policy.</li>
            <li><strong className="text-fg">Private by design.</strong> What a visitor chooses and any buddy they upload stay in their own browser. Only the optional chat sends anything, and only to the address you set.</li>
            <li><strong className="text-fg">Kind to motion.</strong> It respects reduced motion and every control works from the keyboard.</li>
            <li><strong className="text-fg">Works in other projects.</strong> It is also the guide character in <a href={site.atlasUrl} target="_blank" rel="noopener noreferrer" className="link text-fg">Journey Atlas</a>, a scroll story on a 3D globe.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 pb-4 sm:px-6">
        <div className="sticker bg-accent px-6 py-14 text-center text-accent-fg sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-3xl font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-bold tracking-tight">Which buddy would you put on your site?</h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-lg leading-8 opacity-90">Install it in a minute. If something is missing please open an issue on GitHub, because feature requests are very welcome.</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/docs/getting-started" className="btn btn-quiet">Get started</Link>
            <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">Star it on GitHub</a>
          </div>
        </div>
      </section>
    </>
  )
}
