import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'What is new and what comes next',
  description: 'Version 0.2.0 of Sprite Buddy added a chat, a new page search and buttons you can restyle. Here is what may come after it.',
}

const PLAN = [
  ['Chat, new in 0.2.0', 'A visitor can ask the buddy a question and get an answer from the model you choose, or from answers you wrote. The key stays on your server, and a site that does not set a chat address gets no chat button and sends nothing.'],
  ['Your own buttons, new in 0.2.0', 'Choose what the chat, search, settings and lab buttons look like, which icon each one shows and what it says.'],
  ['A new page search, new in 0.2.0', 'The search opens as a small panel next to the buddy, highlights what matches and remembers the last few searches in the browser.'],
  ['An idea I am weighing', 'A short memory of the conversation across pages. It is not promised. Tell me if it matters to you.'],
  ['Still tiny and still private by default', 'Everything works without a server, and the chat is an opt in layer. Visitors can switch it off in the menu and you can leave it out of the features list.'],
]

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-20">
      <p className="pixel text-sm text-pop">New in {site.version}</p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,5.4vw,4.2rem)] leading-[1] font-bold tracking-tight">Your buddy can now chat.</h1>
      <p className="mt-6 max-w-[56ch] text-lg leading-8 text-fg-muted">The buddy used to say only the lines you wrote. Version 0.2.0 adds an optional chat, and the buddy in the corner of this page has it. This page says what is done and what may come after.</p>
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
        <h2 className="font-display text-2xl font-bold tracking-tight text-fg">Already using 0.1.1?</h2>
        <p className="mt-3">Update the package and your site keeps working as it does now. The chat stays off until you set a chat address. If the setup command copied the script into your site, delete that copy and run it again. The <a href={`${site.githubUrl}/blob/main/CHANGELOG.md`} target="_blank" rel="noopener noreferrer" className="link text-fg">changelog</a> has the details.</p>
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
