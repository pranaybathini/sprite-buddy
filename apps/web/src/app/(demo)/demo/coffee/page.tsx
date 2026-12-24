import type { CSSProperties } from 'react'
import { SpriteBuddy } from 'sprite-buddy/react'

export const metadata = { title: 'Ember Coffee Roasters' }

const BEANS = [['Ember blend', 'Dark chocolate and orange peel', '$16', '#e4572e'], ['Morning light', 'Honey and stone fruit', '$18', '#f2a541'], ['Night shift', 'Smoke and toasted almond', '$17', '#5b3a29']]
const brand = { '--buddy-accent': '#ff7a3d', '--buddy-on-accent': '#1a0a00', '--buddy-radius': '4px', '--buddy-bg': '#1f140d', '--buddy-surface': '#2b1d14', '--buddy-fg': '#f6ede4', '--buddy-muted': '#c9b8a8', '--buddy-border': '#5a4232' } as CSSProperties

export default function Page() {
  return (
    <div className="min-h-screen bg-[#140d09] text-[#f6ede4]" style={brand}>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 py-6 text-sm">
        <span className="font-serif text-xl tracking-wide">EMBER</span>
        <nav className="flex gap-6 text-[#c9b8a8]"><a href="#beans">Beans</a><a href="#subscribe">Subscribe</a></nav>
      </header>
      <main className="mx-auto max-w-4xl px-6 pb-40">
        <h1 className="mt-14 max-w-2xl font-serif text-6xl leading-[1.02] tracking-tight">Roasted slow. Shipped the next day.</h1>
        <p className="mt-6 max-w-lg leading-8 text-[#c9b8a8]">Small batches from a roastery in Pune. We roast on Tuesday and post on Wednesday so your first cup is still fresh.</p>
        <a href="#beans" className="mt-8 inline-block bg-[#ff7a3d] px-6 py-3 text-sm font-semibold text-[#1a0a00]">Shop the beans</a>
        <section id="beans" className="mt-24 grid gap-5 sm:grid-cols-3">
          {BEANS.map(([n, d, p, c]) => (
            <article key={n} className="border border-[#3a2a20] p-5">
              <div className="grid h-40 place-items-center" style={{ background: c }}>
                <span className="font-serif text-2xl text-[#140d09]">{n}</span>
              </div>
              <h2 className="mt-4 font-medium">{n}</h2>
              <p className="mt-1 text-sm text-[#c9b8a8]">{d}</p>
              <p className="mt-3 text-sm">{p} per 250 g</p>
            </article>
          ))}
        </section>
      </main>
      <SpriteBuddy
        pets="/pets/index.json"
        pet="ember"
        size="L"
        theme="dark"
        lines="/examples/coffee-lines.json"
        features="talk size chat"
        chatUrl="/api/chat?about=coffee"
        chatLabel="Ask the roaster"
        chatGreeting="Hey! Tell me how you drink your coffee and I will pick the beans."
        chatSuggestions={['A flat white', 'Black, from a filter', 'When do you ship?']}
      />
    </div>
  )
}
