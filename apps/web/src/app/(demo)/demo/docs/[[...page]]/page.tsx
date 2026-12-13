import { notFound } from 'next/navigation'
import { SpriteBuddy } from 'sprite-buddy/react'

const PAGES: Record<string, { title: string; body: string; code: string }> = {
  '': { title: 'Welcome to Fieldnote', body: 'Fieldnote turns a folder of markdown into a fast documentation site. Press Ctrl or Cmd and K, or tap the magnifier under the buddy, to jump to any page.', code: 'npx fieldnote init' },
  install: { title: 'Install', body: 'Add Fieldnote to a project with one command. It needs Node 20 or newer and creates a docs folder if you do not have one.', code: 'npm install fieldnote\nnpx fieldnote init' },
  config: { title: 'Configuration', body: 'Everything lives in one file. Change the title and the sidebar order here and the site rebuilds in under a second.', code: '{\n  "title": "My docs",\n  "sidebar": ["install", "config", "deploy"]\n}' },
  deploy: { title: 'Deploy', body: 'Build the site and upload the output folder to any static host. There is no server to run.', code: 'npx fieldnote build\nnpx fieldnote deploy' },
}
const NAV = [['', 'Welcome'], ['install', 'Install'], ['config', 'Configuration'], ['deploy', 'Deploy']]

export default async function Page({ params }: { params: Promise<{ page?: string[] }> }) {
  const key = (await params).page?.[0] ?? ''
  const page = PAGES[key]
  if (!page) notFound()
  return (
    <div className="min-h-screen bg-white font-sans text-[#1f2328]">
      <header className="flex h-14 items-center gap-3 border-b border-[#e5e7eb] px-5">
        <span className="grid size-7 place-items-center rounded-md bg-[#2563eb] text-sm font-bold text-white">F</span>
        <span className="font-semibold">Fieldnote</span>
        <span className="ml-auto rounded-md border border-[#e5e7eb] px-3 py-1 text-xs text-[#6b7280]">Search with Ctrl K</span>
      </header>
      <div className="mx-auto grid max-w-5xl grid-cols-[170px_1fr] gap-8 px-5 py-8 max-sm:grid-cols-1">
        <nav aria-label="Docs">
          <ul className="grid gap-1 text-sm">
            {NAV.map(([slug, label]) => (
              <li key={slug}>
                <a href={`/demo/docs${slug ? `/${slug}` : ''}`} className={`block rounded-md px-3 py-1.5 ${slug === key ? 'bg-[#eff6ff] font-medium text-[#1d4ed8]' : 'text-[#4b5563] hover:bg-[#f3f4f6]'}`}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-xl pb-40">
          <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
          <p className="mt-4 leading-7 text-[#4b5563]">{page.body}</p>
          <pre className="mt-5 overflow-x-auto rounded-lg bg-[#0f172a] p-4 font-mono text-[13px] leading-6 text-[#e2e8f0]">{page.code}</pre>
        </article>
      </div>
      <SpriteBuddy pets="/pets/index.json" pet="blip" size="M" features="search" searchIndex="/examples/docs-index.json" />
    </div>
  )
}
