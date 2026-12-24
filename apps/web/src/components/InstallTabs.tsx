'use client'
import { useState } from 'react'
import { CodeBlock } from './CodeBlock'

const TABS = [
  { id: 'cli', label: 'One command', lang: 'bash', note: 'Works for Next.js, Astro, Vite and plain HTML. It shows you the lines it will add and asks first, and it never overwrites a file.', code: 'npm install sprite-buddy\nnpx sprite-buddy init' },
  { id: 'chat', label: 'Add the chat', lang: 'bash', note: 'Writes a function that asks Gemini. Leave out the flag for Claude, or use openai or ai-sdk. Then set your key at your host and add chat-url="/api/chat" to the buddy.', code: 'npx sprite-buddy chat --provider google\nnpm install @google/genai' },
  { id: 'react', label: 'React', lang: 'tsx', note: 'The wrappers are safe to render on the server, so they work in a Next.js layout exactly as written.', code: `import { SpriteBuddy, BuddyLab } from 'sprite-buddy/react';\n\n// in your layout\n<SpriteBuddy pets="/pets/index.json" labUrl="/buddy-lab" chatUrl="/api/chat" />\n\n// on your settings page\n<BuddyLab pets="/pets/index.json" chatUrl="/api/chat" />` },
  { id: 'script', label: 'Script tag', lang: 'html', note: 'The one-file build uses the sample buddy and needs no build step at all.', code: '<script type="module" src="https://unpkg.com/sprite-buddy@0.2.0/dist/browser.js"></script>\n<sprite-buddy></sprite-buddy>' },
  { id: 'element', label: 'Vite or Astro', lang: 'js', note: 'Importing the element defines both custom elements and is safe to run on the server.', code: "import 'sprite-buddy/element';\n\n// then in your page\n// <sprite-buddy pets=\"/pets/index.json\" lab-url=\"/buddy-lab\"></sprite-buddy>" },
]

export function InstallTabs() {
  const [id, setId] = useState('cli')
  const tab = TABS.find((t) => t.id === id) ?? TABS[0]!
  return (
    <div className="min-w-0">
      <div role="tablist" aria-label="Install method" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={t.id === id} onClick={() => setId(t.id)} className="chip">{t.label}</button>
        ))}
      </div>
      <CodeBlock code={tab.code} lang={tab.lang} />
      <p className="mt-4 max-w-[60ch] leading-7 text-fg-muted">{tab.note}</p>
    </div>
  )
}
