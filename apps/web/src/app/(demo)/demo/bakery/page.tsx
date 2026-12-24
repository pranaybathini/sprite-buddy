import type { CSSProperties } from 'react'
import { SpriteBuddy } from 'sprite-buddy/react'

export const metadata = { title: 'Corner Bakery' }

const BREAD = [['Seeded loaf', 'Vegan, with sunflower and flax', '4.20'], ['Butter croissant', 'Baked twice every morning', '2.10'], ['Cinnamon knot', 'Sticky on purpose', '2.60'], ['Birthday cake', 'Order two days ahead', 'from 28']]
const brand = { '--buddy-accent': '#a4551e', '--buddy-on-accent': '#ffffff' } as CSSProperties

export default function Page() {
  return (
    <div className="min-h-screen bg-[#fdf8f0] font-serif text-[#3a2a1c]" style={brand}>
      <main className="mx-auto max-w-4xl px-6 pt-14 pb-60">
        <p className="font-sans text-xs font-semibold tracking-widest text-[#a4551e] uppercase">Baking since 1998</p>
        <h1 className="mt-3 text-6xl leading-none tracking-tight">Corner Bakery</h1>
        <p className="mt-5 max-w-md text-lg leading-8 text-[#6b5644]">Bread out of the oven at eight. Come early if you want the seeded loaf.</p>
        <ul className="mt-10 max-w-md divide-y divide-[#eadcc7] border-y border-[#eadcc7]">
          {BREAD.map(([name, note, price]) => (
            <li key={name} className="flex items-baseline justify-between gap-4 py-4">
              <div>
                <p className="text-xl">{name}</p>
                <p className="mt-1 font-sans text-sm text-[#7d6753]">{note}</p>
              </div>
              <span className="font-sans text-sm">{price}</span>
            </li>
          ))}
        </ul>
      </main>
      <SpriteBuddy
        pets="/pets/index.json"
        pet="ember"
        size="L"
        theme="light"
        lines="/examples/bakery-lines.json"
        features="talk chat"
        chatUrl="/api/chat?about=bakery"
        chatGreeting="Hi! Ask me about opening hours, allergies or cakes."
        chatSuggestions={['When are you open?', 'Is anything vegan?', 'Can I order a cake?']}
      />
    </div>
  )
}
