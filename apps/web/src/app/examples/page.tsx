import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { BrandDemo, DocsDemo, MinimalDemo, OnboardingDemo, PortfolioDemo, SettingsDemo } from '@/components/ExampleDemos'
import { Markdown } from '@/components/Markdown'

export const metadata: Metadata = {
  title: 'Examples',
  description: 'Six live examples of Sprite Buddy in portfolios and docs and products, each with the code that makes it.',
}

const EXAMPLES: { id: string; title: string; body: string; code: string; demo: ReactNode }[] = [
  {
    id: 'portfolio',
    title: 'Personality on a portfolio',
    body: 'A pet with a remark for every page turns a personal site into something with a voice. Point `lines` at a small JSON file and the pet picks one line at a time without repeating itself. Click the pet to hear it.',
    code: `<sprite-buddy
  pets="/pets/index.json"
  lines="/lines.json"
  features="talk size"
></sprite-buddy>

// /lines.json
{ "*": ["Welcome to my corner of the internet."], "idle": ["Still here."] }`,
    demo: <PortfolioDemo />,
  },
  {
    id: 'docs',
    title: 'A docs-site helper',
    body: 'Keep only the search and the buddy becomes a command palette with a friendly face. It builds its results from your links or from a `search-index` file you generate at build time. Open the search with the magnifier under the pet.',
    code: `<sprite-buddy
  features="search"
  search-index="/search-index.json"
></sprite-buddy>

// /search-index.json
{ "entries": [{ "path": "/docs/theming", "title": "Theming", "hint": "CSS properties" }] }`,
    demo: <DocsDemo />,
  },
  {
    id: 'onboarding',
    title: 'Onboarding tips in a product',
    body: 'Lines are keyed by path, so a pet can say where the invoices are on the billing page and stay quiet elsewhere. The `hide-on` attribute keeps it away from checkout or any page where it would get in the way.',
    code: `<sprite-buddy
  lines="/tips.json"
  features="talk hide"
  hide-on="/checkout*"
></sprite-buddy>

// /tips.json
{ "/billing": ["Invoices are here."], "*": ["Your draft saves itself."] }`,
    demo: <OnboardingDemo />,
  },
  {
    id: 'brand',
    title: 'A brand mascot',
    body: 'Set the `--buddy-*` custom properties on the element or a parent and the menu and bubbles match your brand. For deeper changes the buddy exposes CSS parts such as `bubble` and `panel`.',
    code: `sprite-buddy {
  --buddy-accent: #f97316;
  --buddy-on-accent: #1a0a00;
  --buddy-radius: 4px;
}
sprite-buddy::part(bubble) { font-family: Georgia, serif; }`,
    demo: <BrandDemo />,
  },
  {
    id: 'settings',
    title: 'Settings of your own',
    body: 'Register a switch or a choice with `defineSetting` and it appears in the buddy menu and on the settings page. The value is saved in the visitor browser and your code reads it back. Open the buddy menu and change them, then press Save.',
    code: `import { defineSetting, getSetting, onSetting } from 'sprite-buddy';

defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true });
defineSetting({ id: 'voice', label: 'Voice', type: 'choice',
  choices: [{ value: 'soft', label: 'Soft' }, { value: 'loud', label: 'Loud' }], default: 'soft' });

onSetting('voice', (value) => speak(value));
if (getSetting('confetti')) launchConfetti();`,
    demo: <SettingsDemo />,
  },
  {
    id: 'minimal',
    title: 'Almost nothing at all',
    body: 'The `features` attribute is a site decision. Name only what you want and every other button and shortcut disappears. Here the visitor gets the pet and the size buttons and nothing else.',
    code: `<sprite-buddy features="size"></sprite-buddy>`,
    demo: <MinimalDemo />,
  },
]

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-14 max-w-3xl">
        <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-tight">Examples</h1>
        <p className="mt-4 text-lg leading-8 text-fg-muted">
          Every demo below is a live buddy with the exact attributes shown beside it. Each one lives in the page flow here so you can try several at once.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-24">
        {EXAMPLES.map((e, i) => (
          <section key={e.id} id={e.id} className="grid scroll-mt-24 grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14">
            <div className={`grid min-w-0 grid-cols-1 gap-6 ${i % 2 ? 'lg:order-2' : ''}`}>
              <h2 className="font-display text-3xl leading-tight font-bold tracking-tight">{e.title}</h2>
              <Markdown>{e.body}</Markdown>
              <Markdown>{'```js\n' + e.code + '\n```'}</Markdown>
            </div>
            <div className={`min-w-0 ${i % 2 ? 'lg:order-1' : ''}`}>{e.demo}</div>
          </section>
        ))}
      </div>
    </div>
  )
}
