import Link from 'next/link'
import { BrowserFrame } from '@/components/BrowserFrame'
import { CodeBlock } from '@/components/CodeBlock'
import { CopyCommand } from '@/components/CopyCommand'
import { InstallTabs } from '@/components/InstallTabs'
import { JsonLd } from '@/components/JsonLd'
import { StateStrip } from '@/components/StateStrip'
import { INSTALL, site } from '@/lib/site'

const VISITORS = [
  ['Move it or hide it', 'Drag it with the mouse, move it with the arrow keys, or press Alt and H to hide it. It stays hidden on the next page.'],
  ['Pick another character', 'The settings page lets every visitor switch buddies or upload a spritesheet of their own.'],
  ['Switch parts off', 'Chat, page search and speech bubbles each have a switch in the menu.'],
]
const ANSWERS = `const answers = [
  { words: ['hour', 'open', 'close'],
    text: 'We are open from 8 to 6.' },
  { words: ['vegan', 'nuts', 'allerg'],
    text: 'The seeded loaf is vegan.' },
]`
const EXAMPLES = [
  ['chat', 'A shop that answers questions'],
  ['portfolio', 'A portfolio that answers'],
  ['docs', 'A docs site with search'],
  ['onboarding', 'Help inside a product'],
  ['brand', 'A shop assistant in your colours'],
  ['settings', 'Part of your own app'],
]

export default function Home() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: site.name, description: site.description, codeRepository: site.githubUrl, programmingLanguage: 'TypeScript', license: 'https://opensource.org/licenses/MIT', author: { '@type': 'Person', name: 'Pranay Bathini', url: site.homeUrl } }} />

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:pt-20 lg:pb-28">
        <div className="min-w-0">
          <Link href="/roadmap" className="pixel inline-block rounded-md border-2 border-edge bg-pop-soft px-3 py-1 text-xs hover:bg-surface">New in {site.version}: chat and a new search</Link>
          <h1 className="mt-6 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] leading-[0.96] font-bold tracking-tight text-balance">A little buddy that talks back.</h1>
          <p className="mt-6 max-w-[48ch] text-lg leading-8 text-fg-muted">Sprite Buddy puts an animated character in the corner of your website. Visitors can ask it questions, find pages with it and drag it around. The answers come from an AI model or from a list you write.</p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link href="/playground" className="btn whitespace-nowrap">Open the playground</Link>
            <CopyCommand command={INSTALL} className="sm:w-72" />
          </div>
          <p className="mt-5 text-sm text-fg-subtle">The window is a real website. Press the speech bubble under the buddy and ask what Ada has built.</p>
        </div>
        <BrowserFrame url="ada.example" href="/demo/portfolio">
          <iframe src="/demo/portfolio" title="A portfolio website with a draggable Sprite Buddy" className="block h-[460px] w-full border-0 bg-white sm:h-[540px]" />
        </BrowserFrame>
      </section>

      <section className="border-y-2 border-edge bg-surface-2/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">What it does for your visitors</h2>
          <div className="sticker mt-10 grid grid-cols-1 overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
            <div className="grid content-center gap-4 p-7 sm:p-10">
              <h3 className="font-display text-3xl font-bold tracking-tight">It answers questions</h3>
              <p className="max-w-[46ch] text-lg leading-8 text-fg-muted">Somebody asks, the buddy thinks for a moment and the answer appears in its speech bubble. For a longer talk the bubbles expand into a window.</p>
              <Link href="/examples#chat" className="link w-fit font-semibold">Ask the bakery something</Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/feature-chat.webp" alt="Ember answers a question about vegan bread in a speech bubble" width={1520} height={1080} className="h-full w-full border-edge object-cover max-lg:border-t-2 lg:border-l-2" />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="sticker overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/feature-search.webp" alt="The search panel next to Blip, with a matching page and a row to ask Blip instead" width={1450} height={900} loading="lazy" className="aspect-[29/18] w-full border-b-2 border-edge object-cover" />
              <div className="p-7">
                <h3 className="font-display text-2xl font-bold tracking-tight">It finds pages</h3>
                <p className="mt-2 leading-7 text-fg-muted">Ctrl or Cmd and K opens a search made from your links. If no page fits, one more press hands the words to the chat.</p>
                <Link href="/examples#docs" className="link mt-3 inline-flex font-semibold">Try the search</Link>
              </div>
            </div>
            <div className="sticker overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/feature-lines.webp" alt="Blip says a line about the page it stands on" width={1450} height={900} loading="lazy" className="aspect-[29/18] w-full border-b-2 border-edge object-cover" />
              <div className="p-7">
                <h3 className="font-display text-2xl font-bold tracking-tight">It says the right thing on the right page</h3>
                <p className="mt-2 leading-7 text-fg-muted">Write a line or two for the pages that matter in one small file. The buddy picks one when somebody arrives.</p>
                <Link href="/docs/speech-lines" className="link mt-3 inline-flex font-semibold">See the file</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">Bring a model, or write the answers yourself</h2>
        <p className="mt-5 max-w-[62ch] text-lg leading-8 text-fg-muted">The buddy sends each question to an address on your site and shows the text that comes back. What answers there is up to you, and you can change it later without touching the page.</p>
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="grid min-w-0 content-start gap-4">
            <h3 className="font-display text-2xl font-bold tracking-tight">With an AI model</h3>
            <p className="leading-7 text-fg-muted">One command writes the function for Claude, Gemini, OpenAI or the Vercel AI SDK. Your key stays on your server, and the function already limits who can ask and how often.</p>
            <CodeBlock lang="bash" code={'npx sprite-buddy chat --provider google\nnpm install @google/genai'} />
            <Link href="/blog/chat-with-your-buddy-using-gemini" className="link w-fit font-semibold">Set it up with a free Gemini key</Link>
          </div>
          <div className="grid min-w-0 content-start gap-4">
            <h3 className="font-display text-2xl font-bold tracking-tight">With your own answers</h3>
            <p className="leading-7 text-fg-muted">If visitors keep asking the same things, a short list will do. It needs no key, costs nothing to run and never makes anything up. The chats on this site work like this.</p>
            <CodeBlock lang="ts" code={ANSWERS} />
            <Link href="/blog/website-chatbot-without-ai" className="link w-fit font-semibold">Copy the whole function</Link>
          </div>
        </div>
      </section>

      <section className="border-y-2 border-edge bg-surface-2/60 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="min-w-0">
            <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">On your site in two commands</h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-8 text-fg-muted">The setup command finds your framework, shows you the lines it wants to add and asks before it writes them. It copies a sample buddy and creates a settings page. The chat is a third command, whenever you want it.</p>
            <Link href="/docs/getting-started" className="link mt-6 inline-flex font-semibold">Read the getting started guide</Link>
          </div>
          <InstallTabs />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">See it on six different websites</h2>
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
        <Link href="/examples" className="btn btn-quiet mt-10">Try all six</Link>
      </section>

      <section className="border-y-2 border-edge bg-surface-2/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">Pick a character, or draw one</h2>
          <p className="mt-5 max-w-[62ch] text-lg leading-8 text-fg-muted">A buddy is one image with nine rows of animation. Blip and Ember come with the package. Pets made for Codex work as they are, and you can <Link href="/docs/make-your-own-pet" className="link text-fg">draw your own</Link>. Hana, Sora and Luna live on this website.</p>
          <div className="mt-10"><StateStrip /></div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.05] font-bold tracking-tight text-balance">Visitors stay in charge</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-8 text-fg-muted">You decide which of these controls exist. Visitors decide how to use them, and their choices stay in their own browser.</p>
          <Link href="/lab" className="btn btn-quiet mt-7">Open the settings page</Link>
        </div>
        <ul className="divide-y-2 divide-line border-y-2 border-line">
          {VISITORS.map(([t, b]) => (
            <li key={t} className="py-6">
              <h3 className="font-display text-xl font-bold tracking-tight">{t}</h3>
              <p className="mt-1 max-w-[62ch] leading-7 text-fg-muted">{b}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.05] font-bold tracking-tight">Small, private and optional</h2>
          </div>
          <ul className="grid gap-5 leading-8 text-fg-muted">
            <li><strong className="text-fg">No runtime dependencies.</strong> The one-file browser build is about 41 KB gzipped and works under a strict content security policy.</li>
            <li><strong className="text-fg">Private by default.</strong> Nothing leaves the visitor&apos;s browser until you turn on the chat, and the chat only talks to the address you set.</li>
            <li><strong className="text-fg">Kind to motion.</strong> It respects reduced motion and every control works from the keyboard.</li>
            <li><strong className="text-fg">Works in other projects.</strong> It is also the guide character in <a href={site.atlasUrl} target="_blank" rel="noopener noreferrer" className="link text-fg">Journey Atlas</a>, a scroll story on a 3D globe.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 pb-4 sm:px-6">
        <div className="sticker bg-accent px-6 py-14 text-center text-accent-fg sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-3xl font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-bold tracking-tight">Give your website somebody to talk to</h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-lg leading-8 opacity-90">It is free and open source. If something is missing, open an issue on GitHub.</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/docs/getting-started" className="btn btn-quiet">Get started</Link>
            <a href={site.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">Star it on GitHub</a>
          </div>
        </div>
      </section>
    </>
  )
}
