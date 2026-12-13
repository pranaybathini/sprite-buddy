import { SpriteBuddy } from 'sprite-buddy/react'

export const metadata = { title: 'The slow web · Quiet Reader' }

export default function Page() {
  return (
    <div className="min-h-screen bg-[#fcfcfa] font-serif text-[#222]">
      <header className="mx-auto max-w-2xl px-6 py-8 font-sans text-sm text-[#777]">Quiet Reader</header>
      <article className="mx-auto max-w-2xl px-6 pb-40">
        <h1 className="text-4xl leading-tight tracking-tight">On reading slowly</h1>
        <p className="mt-2 font-sans text-sm text-[#888]">Six minute read</p>
        <div className="mt-8 space-y-5 text-lg leading-9 text-[#333]">
          <p>There is a particular kind of attention that only arrives after the first few paragraphs. Before that the mind is still arguing with the tab it left behind.</p>
          <p>A page that asks for nothing helps. No banners and no chat bubbles and no counters. This page keeps one small companion in the corner and gives it exactly one job.</p>
          <p>That job is the size buttons. Bigger when your eyes are tired and smaller when you want it out of the way. Everything else the buddy can do has been switched off by the site.</p>
        </div>
      </article>
      <SpriteBuddy pets="/pets/index.json" pet="blip" size="M" features="size" />
    </div>
  )
}
