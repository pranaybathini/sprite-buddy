'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { PlaygroundOptions } from '@/app/(demo)/demo/playground/PlaygroundTarget'
import { BrowserFrame } from './BrowserFrame'
import { CodeBlock } from './CodeBlock'

const ALL = ['search', 'chat', 'talk', 'pets', 'upload', 'size', 'wander', 'look', 'hide', 'corner', 'shortcuts'] as const
const WHAT: Record<string, string> = {
  search: 'Ctrl or Cmd and K page search',
  chat: 'Questions and answers',
  talk: 'Speech bubbles',
  pets: 'Choose a different buddy',
  upload: 'Upload their own buddy',
  size: 'S, M and L size buttons',
  wander: 'Wander switch',
  look: 'Eyes follow the cursor',
  hide: 'Hide with Alt and H',
  corner: 'Back to corner with Alt and C',
  shortcuts: 'Shortcut list in the lab',
}
const ACCENTS = [['Teal', '#0f766e'], ['Tangerine', '#ea580c'], ['Ink', '#27272a'], ['Rose', '#be123c'], ['Blue', '#1d4ed8']]
const GREETING = 'Hi! Ask me about Sprite Buddy. My answers here are prepared.'
const QUESTIONS = 'How do I install you?\nCan my site have this chat?\nShow me the anime buddies'
const LINES = 'Welcome in. Drag me anywhere you like.\nThis line comes from the box on the left.\nChange these lines and I will say your words.'

export function Playground() {
  const [o, setO] = useState<PlaygroundOptions>({ pet: 'blip', size: 'L', wander: false, features: [...ALL], lines: LINES, accent: '#0f766e', theme: 'light', greeting: GREETING, questions: QUESTIONS, view: 'docked' })
  const [tab, setTab] = useState<'html' | 'react' | 'css'>('html')
  const frame = useRef<HTMLIFrameElement>(null)
  const ready = useRef(false)
  const set = <K extends keyof PlaygroundOptions>(k: K, v: PlaygroundOptions[K]) => setO((p) => ({ ...p, [k]: v }))
  const all = o.features.length === ALL.length

  const post = (message: object) => frame.current?.contentWindow?.postMessage(message, location.origin)
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin === location.origin && (e.data as { type?: string })?.type === 'sb-ready') {
        ready.current = true
        post({ type: 'sb-options', options: o })
      }
    }
    addEventListener('message', on)
    return () => removeEventListener('message', on)
  })
  useEffect(() => {
    if (ready.current) post({ type: 'sb-options', options: o })
  }, [o])

  const chat = o.features.includes('chat')
  const code = useMemo(() => {
    const quoted = (text: string) => text.trim().replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    const questions = o.questions.split('\n').map((q) => q.trim()).filter(Boolean).slice(0, 4).join('|')
    const attrs = ['pets="/pets/index.json"', `pet="${o.pet}"`, `size="${o.size}"`, o.wander && 'wander', o.theme === 'dark' && 'theme="dark"', !all && `features="${o.features.join(' ')}"`, o.lines.trim() && 'lines="/lines.json"', ...(chat ? ['chat-url="/api/chat"', o.greeting.trim() && `chat-greeting="${quoted(o.greeting)}"`, questions && `chat-suggestions="${quoted(questions)}"`, o.view === 'dialog' && 'chat-view="dialog"'] : [])].filter(Boolean) as string[]
    if (tab === 'html') return { lang: 'html', text: `<sprite-buddy\n  ${attrs.join('\n  ')}\n></sprite-buddy>` }
    if (tab === 'react') return { lang: 'tsx', text: `import { SpriteBuddy } from 'sprite-buddy/react';\n\n<SpriteBuddy\n  ${attrs.join('\n  ').replace(/^( *)chat-(\w)/gm, (_, space: string, letter: string) => `${space}chat${letter.toUpperCase()}`)}\n/>` }
    return { lang: 'css', text: `sprite-buddy {\n  --buddy-accent: ${o.accent};\n  --buddy-on-accent: #fff;\n}` }
  }, [o, all, chat, tab])
  const linesFile = `{\n  "/*": [\n${o.lines.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => `    ${JSON.stringify(l)}`).join(',\n')}\n  ]\n}`

  const toggle = (f: string) => set('features', o.features.includes(f) ? o.features.filter((x) => x !== f) : [...o.features, f])
  const label = 'pixel mb-2 block text-xs text-fg-subtle'

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      <form onSubmit={(e) => e.preventDefault()} className="sticker grid min-w-0 gap-6 p-6">
        <fieldset>
          <legend className={label}>1 · Pick a buddy</legend>
          <div className="flex gap-2">
            {[['blip', 'Blip'], ['ember', 'Ember']].map(([id, n]) => (
              <button key={id} type="button" className="chip" aria-pressed={o.pet === id} onClick={() => set('pet', id!)}>{n}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={label}>2 · Size and movement</legend>
          <div className="flex flex-wrap gap-2">
            {(['S', 'M', 'L'] as const).map((s) => <button key={s} type="button" className="chip" aria-pressed={o.size === s} onClick={() => set('size', s)}>{s}</button>)}
            <button type="button" className="chip" aria-pressed={o.wander} onClick={() => set('wander', !o.wander)}>Wander around</button>
          </div>
        </fieldset>
        <fieldset>
          <legend className={label}>3 · What your visitors can do</legend>
          <div className="grid gap-1.5">
            {ALL.map((f) => (
              <label key={f} className="flex items-center gap-3 rounded-lg px-2 py-1 text-sm hover:bg-surface-2">
                <input type="checkbox" checked={o.features.includes(f)} onChange={() => toggle(f)} className="size-4 accent-[var(--accent)]" />
                <span className="font-medium">{f}</span>
                <span className="text-fg-subtle">{WHAT[f]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="lines" className={label}>4 · What it says</label>
          <textarea id="lines" value={o.lines} onChange={(e) => set('lines', e.target.value)} rows={4} className="w-full resize-y rounded-lg border-2 border-edge bg-bg p-3 text-sm leading-6 focus:outline-none" />
          <button type="button" className="chip mt-2" onClick={() => post({ type: 'sb-say' })}>Make it speak now</button>
        </div>
        {chat && (
          <fieldset className="grid gap-3">
            <legend className={label}>5 · The chat</legend>
            <label className="grid gap-1.5 text-sm font-medium">
              First words
              <input value={o.greeting} maxLength={140} onChange={(e) => set('greeting', e.target.value)} className="w-full rounded-lg border-2 border-edge bg-bg p-3 text-sm font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Questions to offer, one on each line
              <textarea value={o.questions} onChange={(e) => set('questions', e.target.value)} rows={3} className="w-full resize-y rounded-lg border-2 border-edge bg-bg p-3 text-sm leading-6 font-normal" />
            </label>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">Opens as</span>
              {([['docked', 'Bubbles'], ['dialog', 'Window']] as const).map(([view, name]) => <button key={view} type="button" className="chip" aria-pressed={o.view === view} onClick={() => set('view', view)}>{name}</button>)}
            </div>
          </fieldset>
        )}
        <fieldset>
          <legend className={label}>6 · Colours</legend>
          <p className="mb-3 text-sm leading-6 text-fg-muted">The accent colours the links in answers, the marked result in the search and the switches in the menu.</p>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map(([n, hex]) => (
              <button key={hex} type="button" aria-label={`${n} accent`} aria-pressed={o.accent === hex} onClick={() => set('accent', hex!)} className={`size-9 rounded-lg border-2 ${o.accent === hex ? 'border-edge shadow-[3px_3px_0_var(--edge)]' : 'border-transparent'}`} style={{ background: hex }} />
            ))}
            <span className="mx-1 h-6 w-px bg-line" aria-hidden />
            {(['light', 'dark'] as const).map((t) => <button key={t} type="button" className="chip capitalize" aria-pressed={o.theme === t} onClick={() => set('theme', t)}>{t} page</button>)}
          </div>
        </fieldset>
      </form>

      <div className="grid min-w-0 grid-cols-1 gap-6 lg:sticky lg:top-24">
        <BrowserFrame url="lantern-journal.example/shop-story">
          <iframe ref={frame} src="/demo/playground" title="Live preview with a real draggable buddy" className="block h-[560px] w-full border-0 bg-bg" onLoad={() => { ready.current = true; post({ type: 'sb-options', options: o }) }} />
        </BrowserFrame>
        <p className="text-sm leading-6 text-fg-muted">This is a real page with the real buddy on it. Ask it something, press Ctrl or Cmd and K inside the window, or drag it around. Everything you change on the left updates it.</p>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-3 lg:col-span-2">
        <h2 className="font-display text-2xl font-bold tracking-tight">Copy the code</h2>
        <div className="flex gap-2">
          {([['html', 'HTML'], ['react', 'React'], ['css', 'CSS']] as const).map(([id, l]) => <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>)}
        </div>
        <CodeBlock code={code.text} lang={code.lang} />
        {chat && tab !== 'css' && <p className="text-sm text-fg-muted">The chat needs a small function at <code className="rounded bg-surface-2 px-1.5 py-0.5">/api/chat</code>. Run <code className="rounded bg-surface-2 px-1.5 py-0.5">npx sprite-buddy chat</code> to write it, or read the <Link href="/docs/chat" className="link">chat docs</Link>.</p>}
        {o.lines.trim() && tab !== 'css' && <CodeBlock code={linesFile} lang="json" />}
        {o.lines.trim() && tab !== 'css' && <p className="text-sm text-fg-muted">Save the second block as <code className="rounded bg-surface-2 px-1.5 py-0.5">/lines.json</code> next to your site.</p>}
      </div>
    </div>
  )
}
