'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { resetSettings, saveSettings } from 'sprite-buddy'
import { SpriteBuddy } from 'sprite-buddy/react'

export type PlaygroundOptions = {
  pet: string
  size: 'S' | 'M' | 'L'
  wander: boolean
  features: string[]
  lines: string
  accent: string
  theme: 'light' | 'dark'
  greeting: string
  /** One question on each line. */
  questions: string
  view: 'docked' | 'dialog'
}
type Buddy = HTMLElement & { say?: (t: string, ms?: number) => void }

const DEFAULTS: PlaygroundOptions = { pet: 'blip', size: 'L', wander: false, features: [], lines: '', accent: '#0f766e', theme: 'light', greeting: '', questions: '', view: 'docked' }

/** The page the playground controls. It is a normal blog page with the real floating buddy on it. */
export function PlaygroundTarget() {
  const [o, setO] = useState<PlaygroundOptions>(DEFAULTS)
  const [linesUrl, setLinesUrl] = useState<string | undefined>()
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(o)
  latest.current = o

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return
      const d = e.data as { type?: string; options?: PlaygroundOptions }
      if (d?.type === 'sb-options' && d.options) setO(d.options)
      if (d?.type === 'sb-say') (host.current?.querySelector('sprite-buddy') as Buddy | null)?.say?.(latest.current.lines.split('\n').map((l) => l.trim()).find(Boolean) ?? 'Add a line in the box and I will say it.', 3500)
    }
    addEventListener('message', onMessage)
    parent.postMessage({ type: 'sb-ready' }, location.origin)
    const clear = () => resetSettings()
    addEventListener('pagehide', clear)
    return () => {
      removeEventListener('message', onMessage)
      removeEventListener('pagehide', clear)
      clear()
    }
  }, [])

  // A visitor's own choices beat attributes, so the controls save through the same door the menu uses.
  useEffect(() => {
    saveSettings({ pet: o.pet, size: o.size, wander: o.wander })
  }, [o.pet, o.size, o.wander])

  useEffect(() => {
    const lines = o.lines.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20)
    if (!lines.length) return setLinesUrl(undefined)
    const url = URL.createObjectURL(new Blob([JSON.stringify({ '/*': lines })], { type: 'application/json' }))
    setLinesUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [o.lines])

  const dark = o.theme === 'dark'
  const style = { '--buddy-accent': o.accent, '--buddy-on-accent': '#ffffff' } as CSSProperties
  return (
    <div ref={host} style={style} className={`min-h-screen font-serif ${dark ? 'bg-[#15171a] text-[#e8e6e1]' : 'bg-[#fbfaf7] text-[#23201b]'}`}>
      <header className={`mx-auto flex max-w-2xl items-center justify-between px-6 py-6 font-sans text-sm ${dark ? 'text-[#9a968d]' : 'text-[#7a746a]'}`}>
        <span className="font-semibold">Lantern Journal</span>
        <span>Drag the buddy anywhere on this page</span>
      </header>
      <article className="mx-auto max-w-2xl px-6 pb-48">
        <h1 className="text-4xl leading-tight tracking-tight">A small shop that taught me to ship slowly</h1>
        <p className={`mt-3 font-sans text-sm ${dark ? 'text-[#8a867e]' : 'text-[#9a948a]'}`}>A page like this is where your own buddy would live</p>
        <div className="mt-8 space-y-5 text-lg leading-9">
          <p>When I opened the shop I thought a website only needed to list the things I sold. The first month showed me that people wanted to know who was behind the counter.</p>
          <p>So I added a small companion to the corner of every page. It says hello and points people to the right shelf and it never blocks a button.</p>
          <p>Visitors can pick it up and move it somewhere else. The ones who do this tend to stay on the site longer, which I did not expect at all.</p>
          <p>That is the whole idea behind this preview. It is an ordinary page with a real buddy on top of it, so everything you change on the left happens here.</p>
        </div>
      </article>
      <SpriteBuddy
        pets="/pets/index.json"
        pet={o.pet}
        size={o.size}
        wander={o.wander}
        theme={o.theme}
        features={o.features.join(' ')}
        lines={linesUrl}
        sitemap="/sitemap.xml"
        chatUrl="/api/chat"
        chatGreeting={o.greeting}
        chatSuggestions={o.questions.split('\n').map((q) => q.trim()).filter(Boolean)}
        chatView={o.view}
      />
    </div>
  )
}
