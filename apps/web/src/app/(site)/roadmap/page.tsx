import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'What is coming next',
  description: 'Chat arrives in the next release of Sprite Buddy. Here is what comes after it.',
}

const PLAN = [
  ['Chat, in the next release', 'A visitor can ask the buddy a question and get an answer from the model you choose. It is built and tested, and it arrives with the next release. The key stays on your server, and a site that does not set a chat address is unchanged.'],
  ['Customise the dock buttons', 'Choose what the chat, search, settings and lab buttons look like and which ones show. This is planned and is the next piece of work.'],
  ['Ideas I am weighing', 'The buddy reacting while an answer is on its way, a short memory of the conversation across pages, and starter questions a visitor can tap. None of these is promised. Tell me which matters to you.'],
  ['Still tiny and still private by default', 'Everything works without a server, and the chat is an opt in layer. Visitors can switch it off in the menu and you can leave it out of the features list.'],
]

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-20">
      <p className="pixel text-sm text-pop">Next release</p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,5.4vw,4.2rem)] leading-[1] font-bold tracking-tight">Your buddy can now chat.</h1>
      <p className="mt-6 max-w-[56ch] text-lg leading-8 text-fg-muted">Until now the buddy talked from lines you wrote. The next release adds an optional chat that connects it to a model of your choice, such as a free Gemini key. This page says what is done and what comes after.</p>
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
        <p className="mt-3">The published version is {site.version} and it has no chat. The chat is finished and waiting for its release, which will be announced on GitHub and in the changelog. Until then the docs describe the release that is coming.</p>
        <p className="mt-3">If you have an idea for what a chatting buddy should do on your site please tell me, because it will shape what gets built first.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a href={`${site.githubUrl}/issues/new`} target="_blank" rel="noopener noreferrer" className="btn btn-pop">Share an idea on GitHub</a>
          <Link href="/blog/the-buddy-that-can-talk-back" className="btn btn-quiet">Read the story</Link>
          <Link href="/docs/chat" className="btn btn-quiet">Chat docs</Link>
        </div>
      </div>
    </div>
  )
}
