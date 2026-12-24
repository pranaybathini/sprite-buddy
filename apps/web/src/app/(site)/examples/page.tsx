import type { Metadata } from 'next'
import Link from 'next/link'
import { BrowserFrame } from '@/components/BrowserFrame'
import { CodeBlock } from '@/components/CodeBlock'

export const metadata: Metadata = {
  title: 'Example sites',
  description: 'Seven small websites with a real Sprite Buddy on each. Drag the buddy and click it, then copy the code behind it.',
}

type Example = { id: string; path: string; host: string; title: string; story: string; try: string; lang: string; code: string; more?: [href: string, label: string] }

const EXAMPLES: Example[] = [
  {
    id: 'chat',
    path: '/demo/bakery',
    host: 'corner-bakery.example',
    title: 'A shop that answers questions',
    story: 'People ask a bakery the same things every day. When are you open, is it vegan, can I order a cake? The buddy answers them from a short list the owner wrote, so there is no AI and no monthly bill. Point chat-url at a function with a model instead and nothing else on the page changes.',
    try: 'Press the speech bubble under the buddy and pick a question, or type your own.',
    lang: 'html',
    code: `<sprite-buddy
  features="talk chat"
  chat-url="/api/chat"
  chat-greeting="Hi! Ask me about opening hours, allergies or cakes."
  chat-suggestions="When are you open?|Is anything vegan?|Can I order a cake?"
></sprite-buddy>`,
    more: ['/blog/website-chatbot-without-ai', 'Read how to write the answers'],
  },
  {
    id: 'portfolio',
    path: '/demo/portfolio',
    host: 'ada.example',
    title: 'A portfolio that answers',
    story: 'Ada has a quiet portfolio and wants visitors to feel she is a real person. One small file of lines makes the buddy say something warm, and a short list of prepared answers lets it tell people what she has built and how to reach her.',
    try: 'Press the speech bubble under the buddy and ask what Ada has built.',
    lang: 'html',
    code: `<sprite-buddy
  pets="/pets/index.json"
  lines="/lines.json"
  features="talk size chat"
  chat-url="/api/chat"
  chat-suggestions="What has Ada built?|How do I reach her?"
></sprite-buddy>`,
  },
  {
    id: 'docs',
    path: '/demo/docs',
    host: 'fieldnote.example/docs',
    title: 'A docs site with a search helper',
    story: 'A documentation site rarely needs a mascot talking over the text. Here the buddy keeps only its search, so it works like a command palette with a friendly face. The results come from a small JSON file made at build time.',
    try: 'Press Ctrl or Cmd and K, or tap the magnifier under the buddy.',
    lang: 'html',
    code: `<sprite-buddy
  features="search"
  search-index="/search-index.json"
></sprite-buddy>`,
  },
  {
    id: 'onboarding',
    path: '/demo/app',
    host: 'app.ledgerly.example',
    title: 'Onboarding tips inside a product',
    story: 'Ledgerly is an invoicing app. The buddy says where the invoices live on the billing page and who can see what on the team page. It hides itself on checkout so it never sits next to a payment form.',
    try: 'Switch between Billing and Team and watch what it says. Open New invoice to see it leave.',
    lang: 'html',
    code: `<sprite-buddy
  lines="/tips.json"
  features="talk hide"
  hide-on="/checkout*"
></sprite-buddy>

<!-- /tips.json -->
{ "/billing": ["Invoices live here."], "*": ["Need a hand?"] }`,
  },
  {
    id: 'brand',
    path: '/demo/coffee',
    host: 'ember-coffee.example',
    title: 'A brand mascot in your colours',
    story: 'A coffee roaster wants the buddy to look like part of the brand. Three CSS custom properties give it an orange accent and square corners, and the dark theme keeps its menu readable on a dark page.',
    try: 'Open the buddy menu to see the orange accent.',
    lang: 'css',
    code: `sprite-buddy {
  --buddy-accent: #ff7a3d;
  --buddy-on-accent: #1a0a00;
  --buddy-radius: 4px;
}`,
  },
  {
    id: 'settings',
    path: '/demo/notes',
    host: 'pocketnotes.example',
    title: 'Settings that belong to your app',
    story: 'A notes app adds two switches of its own to the buddy menu. A visitor turns confetti off or makes the voice loud, the choice is saved in their browser, and the app reads it back the next time they press Save.',
    try: 'Open the buddy menu, change a setting and press Save note.',
    lang: 'js',
    code: `import { defineSetting, getSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true });

if (getSetting('confetti')) launchConfetti();`,
  },
  {
    id: 'minimal',
    path: '/demo/reader',
    host: 'quietreader.example',
    title: 'Almost nothing at all',
    story: 'A reading site wants calm. The features attribute names only the size buttons, so every other button and shortcut disappears and the buddy is just a small friend that can be made bigger or smaller.',
    try: 'Open the menu. There is only one control.',
    lang: 'html',
    code: `<sprite-buddy features="size"></sprite-buddy>`,
  },
]

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-14 max-w-3xl">
        <p className="pixel text-sm text-accent">Example sites</p>
        <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.02] font-bold tracking-tight">Seven websites with a buddy on each.</h1>
        <p className="mt-4 text-lg leading-8 text-fg-muted">Every window is a small website built for this page. The buddy on each one is the real package, so drag it and click it and open its menu. Use the arrow at the top right of a window to open that site full screen.</p>
      </div>
      <div className="grid grid-cols-1 gap-24">
        {EXAMPLES.map((e, i) => (
          <section key={e.id} id={e.id} className="grid scroll-mt-24 grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
            <div className={`grid min-w-0 grid-cols-1 gap-5 ${i % 2 ? 'lg:order-2' : ''}`}>
              <p className="pixel text-sm text-pop">Example {i + 1}</p>
              <h2 className="font-display text-3xl leading-tight font-bold tracking-tight">{e.title}</h2>
              <p className="text-lg leading-8 text-fg-muted">{e.story}</p>
              <p className="sticker bg-pop-soft px-4 py-3 text-sm font-medium leading-6">Try it · {e.try}</p>
              <CodeBlock code={e.code} lang={e.lang} />
              {e.more && <Link href={e.more[0]} className="link w-fit text-sm font-medium">{e.more[1]}</Link>}
            </div>
            <div className={`min-w-0 ${i % 2 ? 'lg:order-1' : ''}`}>
              <BrowserFrame url={e.host} href={e.path}>
                <iframe src={e.path} loading="lazy" title={`${e.title}, a live example`} className="block h-[480px] w-full border-0 bg-white sm:h-[560px]" />
              </BrowserFrame>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
