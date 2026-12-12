'use client'
import { useState } from 'react'

const TABS = [
  {
    id: 'cli',
    label: 'One command',
    note: 'Works for Next.js, Astro, Vite and plain HTML. It shows you the lines it adds and asks first. It never overwrites a file.',
    code: `npm install sprite-buddy
npx sprite-buddy init`,
  },
  {
    id: 'react',
    label: 'React',
    note: 'The wrappers are safe to render on the server, so they work in a Next.js layout as written.',
    code: `import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';

// in your layout
<SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" />

// on your settings page
<BuddyLab pets="/pets/index.json" />`,
  },
  {
    id: 'script',
    label: 'Script tag',
    note: 'The one-file build uses the sample pet and needs no build step at all.',
    code: `<script type="module" src="https://unpkg.com/sprite-buddy@0.1.1/dist/browser.js"></script>
<sprite-buddy></sprite-buddy>`,
  },
  {
    id: 'element',
    label: 'Vite or Astro',
    note: 'Importing the element defines both custom elements and is safe on the server.',
    code: `import 'sprite-buddy/element';

<sprite-buddy pets="/pets/index.json" lab-url="/buddy-lab"></sprite-buddy>`,
  },
]

export function InstallTabs() {
  const [id, setId] = useState('cli')
  const tab = TABS.find((t) => t.id === id) ?? TABS[0]!
  return (
    <div className="overflow-hidden rounded-3xl bg-code text-[#e6efe9] shadow-soft">
      <div role="tablist" aria-label="Install method" className="flex gap-1 overflow-x-auto border-b border-white/10 p-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            id={`tab-${t.id}`}
            aria-selected={t.id === id}
            aria-controls="install-panel"
            onClick={() => setId(t.id)}
            className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${t.id === id ? 'bg-white/15 text-white' : 'text-[#9db3aa] hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="install-panel" aria-labelledby={`tab-${tab.id}`} className="p-5 sm:p-7">
        <pre className="overflow-x-auto font-mono text-sm leading-7 text-[#e6efe9]">
          <code>{tab.code}</code>
        </pre>
        <p className="mt-5 max-w-[60ch] text-sm leading-6 text-[#9db3aa]">{tab.note}</p>
      </div>
    </div>
  )
}
