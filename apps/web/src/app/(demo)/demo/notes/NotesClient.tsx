'use client'
import { useEffect, useRef, useState } from 'react'
import { defineSetting, getSetting, onSetting } from 'sprite-buddy'
import { SpriteBuddy } from 'sprite-buddy/react'

type Buddy = HTMLElement & { say?: (text: string, ms?: number) => void }

/** Registers two settings of the site's own. They show up in the buddy menu and this page reads them back. */
export function NotesClient() {
  const [confetti, setConfetti] = useState(true)
  const [voice, setVoice] = useState('soft')
  const [burst, setBurst] = useState(0)
  const [text, setText] = useState('Buy oat milk\nCall the plumber\nFinish the draft')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const offs = [
      defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true, icon: 'settings' }),
      defineSetting({ id: 'voice', label: 'Voice', type: 'choice', choices: [{ value: 'soft', label: 'Soft' }, { value: 'loud', label: 'Loud' }], default: 'soft' }),
    ]
    setConfetti(Boolean(getSetting('confetti')))
    setVoice(String(getSetting('voice')))
    const subs = [onSetting('confetti', (v) => setConfetti(Boolean(v))), onSetting('voice', (v) => setVoice(String(v)))]
    return () => {
      subs.forEach((off) => typeof off === 'function' && off())
      offs.forEach((off) => off())
    }
  }, [])

  const save = () => {
    const buddy = ref.current?.querySelector('sprite-buddy') as Buddy | null
    buddy?.say?.(voice === 'loud' ? 'SAVED!' : 'Saved, quietly.', 3200)
    if (confetti) setBurst((n) => n + 1)
  }

  return (
    <div className="min-h-screen bg-[#fdf9ef] font-sans text-[#2a2418]" ref={ref}>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <span className="font-semibold">Pocket Notes</span>
        <span className="text-sm text-[#8a7f68]">Open the buddy menu to change two settings this app added</span>
      </header>
      <main className="mx-auto grid max-w-3xl gap-4 px-6 pb-40">
        <textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Note" rows={7} className="w-full resize-none rounded-xl border border-[#e8dfc8] bg-white p-5 text-lg leading-8 outline-none focus:border-[#c9a54e]" />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button type="button" onClick={save} className="cursor-pointer rounded-lg bg-[#2a2418] px-5 py-2.5 font-medium text-white transition-transform hover:-translate-y-px active:translate-y-px">Save note</button>
          <code className="rounded-md bg-[#f1e9d3] px-2.5 py-1.5">getSetting(&quot;confetti&quot;) = {String(confetti)}</code>
          <code className="rounded-md bg-[#f1e9d3] px-2.5 py-1.5">getSetting(&quot;voice&quot;) = {voice}</code>
        </div>
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-24 flex justify-center gap-2 text-3xl" key={burst}>
          {burst > 0 && ['🎉', '✨', '🎊', '✨', '🎉'].map((e, i) => <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 70}ms`, animationIterationCount: 3 }}>{e}</span>)}
        </div>
      </main>
      <SpriteBuddy pets="/pets/index.json" pet="blip" size="L" features="talk" />
    </div>
  )
}
