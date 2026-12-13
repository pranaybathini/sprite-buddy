import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'What is coming in v2',
  description: 'Sprite Buddy v2 is in progress. It is being built to connect the buddy to an AI agent so visitors can chat with it.',
}

const PLAN = [
  ['A buddy that can answer', 'Today the buddy says lines that you wrote in advance. In v2 a visitor will be able to ask it a question and get an answer from an AI agent that you connect.'],
  ['You choose the agent', 'The idea is that the buddy is the face and the agent behind it is yours. It could know your docs or your products or nothing but your sense of humour.'],
  ['Still tiny and still private by default', 'Version 1 stays free and works without any server. The chat is meant to be an opt in layer that you switch on, so sites that only want a mascot lose nothing.'],
  ['Same settings page', 'Visitors will keep one place to pick a buddy and decide how talkative it is. Turning the agent off will stay one click away.'],
]

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-20">
      <p className="pixel text-sm text-pop">In progress · not released</p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,5.4vw,4.2rem)] leading-[1] font-bold tracking-tight">Version 2 turns the buddy into a chat agent.</h1>
      <p className="mt-6 max-w-[56ch] text-lg leading-8 text-fg-muted">Version 1 gives your site a buddy that talks from a script you wrote. Version 2 is being built so that the same buddy can be connected to an AI agent and hold a real conversation. This page says what the plan is and what is still undecided.</p>
      <ol className="mt-14 grid gap-6">
        {PLAN.map(([t, b], i) => (
          <li key={t} className="sticker grid grid-cols-[3rem_1fr] gap-4 p-6">
            <span className="pixel text-2xl text-pop">{i + 1}</span>
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight">{t}</h2>
              <p className="mt-2 leading-7 text-fg-muted">{b}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-14 max-w-[60ch] leading-8 text-fg-muted">
        <h2 className="font-display text-2xl font-bold tracking-tight text-fg">What this means for you today</h2>
        <p className="mt-3">Nothing changes. Everything on this site works with the published version {site.version}. When v2 ships it will be announced on GitHub and in the changelog.</p>
        <p className="mt-3">If you have an idea for what a chatting buddy should do on your site please tell me, because it will shape what gets built first.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a href={`${site.githubUrl}/issues/new`} target="_blank" rel="noopener noreferrer" className="btn btn-pop">Share an idea on GitHub</a>
          <Link href="/blog/the-buddy-that-can-talk-back" className="btn btn-quiet">Read the story</Link>
        </div>
      </div>
    </div>
  )
}
