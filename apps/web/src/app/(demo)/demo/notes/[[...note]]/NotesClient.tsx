'use client'
import { useEffect, useRef, useState } from 'react'
import { defineSetting, getSetting, onSetting } from 'sprite-buddy'
import { SpriteBuddy } from 'sprite-buddy/react'
import { NOTES, pathOf } from './notes'

type Buddy = HTMLElement & { say?: (text: string, ms?: number) => void }

const idFrom = (path: string) => NOTES.find((note) => pathOf(note.id) === path)?.id

/** A small single page app: it adds two settings to the buddy menu and opens search results itself. */
export function NotesClient({ first }: { first: string }) {
  const [open, setOpen] = useState(first)
  const [texts, setTexts] = useState<Record<string, string>>(() => Object.fromEntries(NOTES.map((note) => [note.id, note.text])))
  const [confetti, setConfetti] = useState(true)
  const [voice, setVoice] = useState('soft')
  const [burst, setBurst] = useState(0)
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

  const show = (id: string) => {
    setOpen(id)
    window.history.pushState(null, '', pathOf(id))
  }

  useEffect(() => {
    const buddy = ref.current?.querySelector('sprite-buddy')
    const navigate = (event: Event) => {
      const id = idFrom((event as CustomEvent<{ path: string }>).detail.path)
      if (!id) return
      event.preventDefault()
      show(id)
    }
    const back = () => setOpen(idFrom(window.location.pathname) ?? NOTES[0].id)
    buddy?.addEventListener('buddy-navigate', navigate)
    window.addEventListener('popstate', back)
    return () => {
      buddy?.removeEventListener('buddy-navigate', navigate)
      window.removeEventListener('popstate', back)
    }
  }, [])

  const save = () => {
    const buddy = ref.current?.querySelector('sprite-buddy') as Buddy | null
    buddy?.say?.(voice === 'loud' ? 'SAVED!' : 'Saved, quietly.', 3200)
    if (confetti) setBurst((n) => n + 1)
  }

  const note = NOTES.find((n) => n.id === open) ?? NOTES[0]
  return (
    <div className="min-h-screen bg-[#fdf9ef] font-sans text-[#2a2418]" ref={ref}>
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 py-6">
        <span className="font-semibold">Pocket Notes</span>
        <span className="rounded-md border border-[#e8dfc8] bg-white px-3 py-1 text-xs text-[#7a6f58]">Find a note with Ctrl K</span>
      </header>
      <div className="mx-auto grid max-w-4xl grid-cols-[180px_1fr] gap-6 px-6 pb-40 max-sm:grid-cols-1">
        <nav aria-label="Notes">
          <ul className="grid gap-1 text-sm">
            {NOTES.map(({ id, title }) => (
              <li key={id}>
                <button type="button" onClick={() => show(id)} aria-current={id === note.id ? 'page' : undefined} className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left ${id === note.id ? 'bg-[#f1e9d3] font-medium' : 'text-[#6b6049] hover:bg-[#f7f1e1]'}`}>
                  {title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <main className="grid content-start gap-4">
          <h1 className="text-2xl font-semibold">{note.title}</h1>
          <textarea value={texts[note.id]} onChange={(e) => setTexts({ ...texts, [note.id]: e.target.value })} aria-label={note.title} rows={6} className="w-full resize-none rounded-xl border border-[#e8dfc8] bg-white p-5 text-lg leading-8 outline-none focus:border-[#c9a54e]" />
          <button type="button" onClick={save} className="w-fit cursor-pointer rounded-lg bg-[#2a2418] px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-px active:translate-y-px">Save note</button>
          <div aria-hidden className="pointer-events-none fixed inset-x-0 top-24 flex justify-center gap-2 text-3xl" key={burst}>
            {burst > 0 && ['🎉', '✨', '🎊', '✨', '🎉'].map((e, i) => <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 70}ms`, animationIterationCount: 3 }}>{e}</span>)}
          </div>
        </main>
      </div>
      <SpriteBuddy pets="/pets/index.json" pet="blip" size="L" features="talk search" searchIndex="/examples/notes-index.json" />
    </div>
  )
}
