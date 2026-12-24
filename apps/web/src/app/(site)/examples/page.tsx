import type { Metadata } from 'next'
import Link from 'next/link'
import { BrowserFrame } from '@/components/BrowserFrame'
import { CodeBlock } from '@/components/CodeBlock'

export const metadata: Metadata = {
  title: 'Example sites',
  description: 'Six small websites with a real Sprite Buddy on each. Drag the buddy and click it, then copy the code behind it.',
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
    title: 'Help inside a product',
    story: 'Ledgerly is an invoicing app, and the buddy is its help desk. It gives a tip on each page, finds pages with the search and answers questions in the chat. A search can turn into a question too. The buddy hides on checkout, so it never sits next to a payment form.',
    try: 'Press Ctrl or Cmd and K, type overdue and choose Ask Ember.',
    lang: 'html',
    code: `<sprite-buddy
  lines="/tips.json"
  search-index="/app-pages.json"
  chat-url="/api/chat"
  features="talk hide search chat"
  hide-on="/checkout*"
></sprite-buddy>`,
    more: ['/docs/page-search', 'Read how search and chat work together'],
  },
  {
    id: 'brand',
    path: '/demo/coffee',
    host: 'ember-coffee.example',
    title: 'A shop assistant in your colours',
    story: 'A coffee roaster lets the buddy recommend beans. A few CSS custom properties give the chat and the menu the brown and orange of the shop. The chat button carries the words of the shop as well.',
    try: 'Press the speech bubble and say how you drink your coffee.',
    lang: 'html',
    code: `<style>
  sprite-buddy {
    --buddy-accent: #ff7a3d;
    --buddy-on-accent: #1a0a00;
    --buddy-bg: #1f140d;
    --buddy-surface: #2b1d14;
    --buddy-fg: #f6ede4;
    --buddy-radius: 4px;
  }
</style>

<sprite-buddy
  theme="dark"
  chat-url="/api/chat"
  chat-label="Ask the roaster"
></sprite-buddy>`,
    more: ['/docs/theming', 'See everything you can restyle'],
  },
  {
    id: 'settings',
    path: '/demo/notes',
    host: 'pocketnotes.example',
    title: 'Part of your own app',
    story: 'In a notes app the search finds notes and opens them without loading the page again, because the app listens for the result. The app also adds two switches of its own to the buddy menu. What a visitor picks there is saved in their browser, and the app reads it back on Save.',
    try: 'Press Ctrl or Cmd and K and open Trip to Lisbon. Then change the voice in the buddy menu and save.',
    lang: 'js',
    code: `import { defineSetting, getSetting } from 'sprite-buddy';

// open a search result in your own router
buddy.addEventListener('buddy-navigate', (event) => {
  event.preventDefault();
  openNote(event.detail.path);
});

// your own switch in the buddy menu
defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true });
if (getSetting('confetti')) launchConfetti();`,
    more: ['/docs/features-and-settings', 'Read about features and settings'],
  },
]

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-14 max-w-3xl">
        <p className="pixel text-sm text-accent">Example sites</p>
        <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.02] font-bold tracking-tight">Six websites with a buddy on each.</h1>
        <p className="mt-4 text-lg leading-8 text-fg-muted">Every window is a small website built for this page. The buddy on each one is the real package, so drag it, search with it and ask it something. Use the arrow at the top right of a window to open that site full screen.</p>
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
