'use client'
import { useEffect, useMemo, useState } from 'react'
import { resetSettings, saveSettings } from 'sprite-buddy'
import { SpriteBuddy } from 'sprite-buddy/react'
import { BrowserFrame, MockPage } from './BrowserFrame'

const FEATURES = ['search', 'talk', 'pets', 'upload', 'size', 'wander', 'look', 'hide', 'corner', 'shortcuts'] as const
type Feature = (typeof FEATURES)[number]
type Size = 'S' | 'M' | 'L'

const DEFAULT_LINES = ['Welcome in. Drag me anywhere you like.', 'This line comes from the box on the left.', 'Change the lines and I will say your words.'].join('\n')

function useLinesUrl(text: string) {
  const [url, setUrl] = useState<string | undefined>()
  useEffect(() => {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20)
    if (!lines.length) return setUrl(undefined)
    const blob = new Blob([JSON.stringify({ '*': lines })], { type: 'application/json' })
    const next = URL.createObjectURL(blob)
    const timer = setTimeout(() => setUrl(next), 250)
    return () => {
      clearTimeout(timer)
      URL.revokeObjectURL(next)
    }
  }, [text])
  return url
}

const ACCENTS = [
  ['Teal', '#0f766e'],
  ['Ember', '#c2410c'],
  ['Ink', '#1f2937'],
  ['Rose', '#be123c'],
  ['Blue', '#1d4ed8'],
]

export function Playground() {
  const [pet, setPet] = useState('blip')
  const [size, setSize] = useState<Size>('L')
  const [wander, setWander] = useState(false)
  const [features, setFeatures] = useState<Feature[]>([...FEATURES])
  const [lines, setLines] = useState(DEFAULT_LINES)
  const [accent, setAccent] = useState('#0f766e')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [tab, setTab] = useState<'html' | 'react' | 'css'>('html')
  const [copied, setCopied] = useState(false)
  const linesUrl = useLinesUrl(lines)

  // A visitor's own choices win over attributes, so the playground saves its controls the way the menu would.
  useEffect(() => {
    saveSettings({ pet, size, wander })
  }, [pet, size, wander])
  useEffect(() => () => resetSettings(), [])

  const all = features.length === FEATURES.length
  const featureList = features.join(' ')
  const toggle = (f: Feature) => setFeatures((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))

  const code = useMemo(() => {
    const dark = theme === 'dark'
    const attrs = [
      'pets="/pets/index.json"',
      `pet="${pet}"`,
      `size="${size}"`,
      wander && 'wander',
      dark && 'theme="dark"',
      !all && `features="${featureList}"`,
      linesUrl && 'lines="/lines.json"',
    ].filter(Boolean) as string[]
    if (tab === 'html') return `<sprite-buddy\n  ${attrs.join('\n  ')}\n></sprite-buddy>`
    if (tab === 'react') {
      const props = [
        'pets="/pets/index.json"',
        `pet="${pet}"`,
        `size="${size}"`,
        wander && 'wander',
        dark && 'theme="dark"',
        !all && `features="${featureList}"`,
        linesUrl && 'lines="/lines.json"',
      ].filter(Boolean) as string[]
      return `import { SpriteBuddy } from 'sprite-buddy/react';\n\n<SpriteBuddy\n  ${props.join('\n  ')}\n/>`
    }
    return `sprite-buddy {\n  --buddy-accent: ${accent};\n  --buddy-on-accent: #fff;\n}`
  }, [pet, size, wander, theme, all, featureList, linesUrl, accent, tab])

  const linesFile = `{\n  "*": [\n${lines
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `    ${JSON.stringify(l)}`)
    .join(',\n')}\n  ]\n}`

  const chip = (on: boolean) =>
    `h-10 rounded-full px-4 text-sm font-medium transition-colors ${on ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-fg-muted hover:text-fg'}`

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr] lg:items-start">
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-7 rounded-3xl border border-line bg-surface p-6">
        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold">Pet</legend>
          <div className="flex gap-2">
            {[
              ['blip', 'Blip'],
              ['ember', 'Ember'],
            ].map(([id, name]) => (
              <button key={id} type="button" aria-pressed={pet === id} onClick={() => setPet(id!)} className={chip(pet === id)}>
                {name}
              </button>
            ))}
          </div>
          <p className="text-sm text-fg-subtle">
            To try your own, open the <a href="/lab" className="underline decoration-accent underline-offset-4">settings page</a> and upload a spritesheet.
          </p>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold">Size and movement</legend>
          <div className="flex flex-wrap gap-2">
            {(['S', 'M', 'L'] as Size[]).map((s) => (
              <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={chip(size === s)}>
                {s}
              </button>
            ))}
            <button type="button" aria-pressed={wander} onClick={() => setWander((w) => !w)} className={chip(wander)}>
              Wander
            </button>
          </div>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold">What visitors get</legend>
          <div className="flex flex-wrap gap-2">
            {FEATURES.map((f) => (
              <button key={f} type="button" aria-pressed={features.includes(f)} onClick={() => toggle(f)} className={`${chip(features.includes(f))} h-9 px-3.5 text-[13px]`}>
                {f}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3">
          <label htmlFor="lines" className="text-sm font-semibold">
            What it says <span className="font-normal text-fg-subtle">(one line per row)</span>
          </label>
          <textarea
            id="lines"
            value={lines}
            onChange={(e) => setLines(e.target.value)}
            rows={4}
            className="w-full resize-y rounded-2xl border border-line bg-bg p-3.5 text-sm leading-6 focus:border-accent focus:outline-none"
          />
          <p className="text-sm text-fg-subtle">Click the pet to hear a line.</p>
        </div>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-sm font-semibold">Look</legend>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map(([name, hex]) => (
              <button
                key={hex}
                type="button"
                aria-label={`${name} accent`}
                aria-pressed={accent === hex}
                onClick={() => setAccent(hex!)}
                className={`size-9 rounded-full ring-2 ring-offset-2 ring-offset-surface transition-shadow ${accent === hex ? 'ring-fg' : 'ring-transparent hover:ring-line'}`}
                style={{ background: hex }}
              />
            ))}
            <span className="mx-1 h-6 w-px bg-line" aria-hidden />
            {(['light', 'dark'] as const).map((t) => (
              <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className={`${chip(theme === t)} capitalize`}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>
      </form>

      <div className="grid gap-6 lg:sticky lg:top-24">
        <BrowserFrame url="your-site.example/blog">
          <div style={{ ['--buddy-accent' as string]: accent, ['--buddy-on-accent' as string]: '#fff' }} className={theme === 'dark' ? 'bg-[#101a18]' : ''}>
            <MockPage title="A post on your site" dark={theme === 'dark'} />
            <div className="flex min-h-[250px] items-end justify-end pt-24 pr-14 pb-6 pl-6 sm:pr-20 sm:pl-10">
              <SpriteBuddy
                inline
                pets="/pets/index.json"
                pet={pet}
                size={size}
                wander={wander}
                theme={theme}
                features={all ? undefined : features}
                lines={linesUrl}
                labUrl="/lab"
              />
            </div>
          </div>
        </BrowserFrame>

        <div className="overflow-hidden rounded-3xl bg-code text-[#e6efe9]">
          <div className="flex items-center gap-1 border-b border-white/10 p-2">
            {(
              [
                ['html', 'HTML'],
                ['react', 'React'],
                ['css', 'CSS'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${tab === id ? 'bg-white/15 text-white' : 'text-[#9db3aa] hover:text-white'}`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1600)
                } catch {}
              }}
              className="ml-auto h-9 rounded-full bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-sm leading-7">
            <code>{code}</code>
          </pre>
          {linesUrl && tab !== 'css' && (
            <details className="border-t border-white/10 px-5 py-4 text-sm">
              <summary className="cursor-pointer text-[#9db3aa] hover:text-white">The lines file this uses (save it as /lines.json)</summary>
              <pre className="mt-3 overflow-x-auto font-mono leading-7">
                <code>{linesFile}</code>
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  )
}
