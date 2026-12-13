import type { ReactNode } from 'react'

/** A browser window around a live page. The address bar can link out to the page in a new tab. */
export function BrowserFrame({ url = 'your-site.example', href, children, className = '' }: { url?: string; href?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`sticker overflow-hidden ${className}`}>
      <div className="flex items-center gap-3 border-b-2 border-edge bg-surface-2 px-3.5 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-3 rounded-full border-2 border-edge bg-[#ff8f6b]" />
          <i className="size-3 rounded-full border-2 border-edge bg-[#ffd166]" />
          <i className="size-3 rounded-full border-2 border-edge bg-[#6fcf97]" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md border border-line bg-bg px-3 py-1 text-xs text-fg-subtle">{url}</span>
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-fg hover:bg-bg">
            Open <span aria-hidden>↗</span>
          </a>
        )}
      </div>
      <div className="bg-surface">{children}</div>
    </div>
  )
}
