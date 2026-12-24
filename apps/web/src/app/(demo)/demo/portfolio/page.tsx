import { SpriteBuddy } from 'sprite-buddy/react'

export const metadata = { title: 'Ada Okafor · Product engineer' }

const WORK = [
  ['Tidemark', 'A tide and weather planner for small boats', '2025'],
  ['Hearth', 'Shared shopping lists that fit on a fridge', '2024'],
  ['Longform', 'A writing app that hides every button until you pause', '2023'],
]

export default function Page() {
  return (
    <div className="min-h-screen bg-[#f7f4ee] font-serif text-[#1a1814]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-8 font-sans text-sm">
        <span className="font-semibold">Ada Okafor</span>
        <nav className="flex gap-6 text-[#6b665c]">
          <a href="#work" className="hover:text-black">Work</a>
          <a href="#about" className="hover:text-black">About</a>
          <a href="#hello" className="hover:text-black">Hello</a>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-40">
        <h1 className="mt-10 text-5xl leading-[1.05] tracking-tight sm:text-6xl">I design and build calm software for people with busy days.</h1>
        <p className="mt-6 max-w-xl font-sans text-lg leading-8 text-[#55514a]">Product engineer in Lagos. Eight years of shipping small tools that people keep using.</p>
        <section id="work" className="mt-20">
          <h2 className="font-sans text-xs font-semibold tracking-widest text-[#8a8478] uppercase">Selected work</h2>
          <ul className="mt-4 divide-y divide-[#e0dacd] border-y border-[#e0dacd]">
            {WORK.map(([name, blurb, year]) => (
              <li key={name} className="flex items-baseline justify-between gap-4 py-5">
                <div>
                  <p className="text-2xl">{name}</p>
                  <p className="mt-1 font-sans text-sm text-[#6b665c]">{blurb}</p>
                </div>
                <span className="font-sans text-sm text-[#8a8478]">{year}</span>
              </li>
            ))}
          </ul>
        </section>
        <section id="about" className="mt-20 max-w-xl font-sans leading-8 text-[#55514a]">
          <h2 className="text-xs font-semibold tracking-widest text-[#8a8478] uppercase">About</h2>
          <p className="mt-4">I started as a mechanical engineer and moved to software when I found out that I like fixing things people touch every day.</p>
        </section>
        <section id="hello" className="mt-20">
          <p className="text-3xl">Say hello at <span className="underline decoration-[#d9a441] decoration-2 underline-offset-4">ada@example.com</span></p>
        </section>
      </main>
      <SpriteBuddy
        pets="/pets/index.json"
        pet="blip"
        size="L"
        lines="/examples/portfolio-lines.json"
        features="talk size chat"
        chatUrl="/api/chat?about=ada"
        chatGreeting="Hi! I look after Ada's site. What would you like to know?"
        chatSuggestions={['What has Ada built?', 'Where is she based?', 'How do I reach her?']}
      />
    </div>
  )
}
