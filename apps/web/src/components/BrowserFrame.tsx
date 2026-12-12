import type { ReactNode } from 'react'

/** A browser window that holds a live demo, so the buddy is shown in a page and not on a blank ground. */
export function BrowserFrame({
  url = 'your-site.example',
  children,
  className = '',
  dark = false,
  style,
}: {
  url?: string
  children: ReactNode
  className?: string
  dark?: boolean
  style?: React.CSSProperties
}) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-line shadow-soft ${className}`}>
      <div className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-2.5 rounded-full bg-[#e9a28f]" />
          <i className="size-2.5 rounded-full bg-[#e8cf86]" />
          <i className="size-2.5 rounded-full bg-[#9fd1a3]" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-full bg-bg px-4 py-1 text-xs text-fg-subtle">{url}</span>
      </div>
      <div className={dark ? 'bg-[#101a18] text-[#e6efe9]' : 'bg-surface text-fg'} style={style}>
        {children}
      </div>
    </div>
  )
}

/** Placeholder page content for a demo, so the buddy has something to sit beside. */
export function MockPage({ title, children, dark = false }: { title: string; children?: ReactNode; dark?: boolean }) {
  return (
    <div className="grid gap-3 px-6 pt-8 pb-4 sm:px-10">
      <h3 className={`font-display text-2xl font-bold tracking-tight ${dark ? 'text-white' : ''}`}>{title}</h3>
      <div className="grid gap-2" aria-hidden>
        <i className={`h-2.5 w-11/12 rounded-full ${dark ? 'bg-white/10' : 'bg-surface-2'}`} />
        <i className={`h-2.5 w-4/5 rounded-full ${dark ? 'bg-white/10' : 'bg-surface-2'}`} />
        <i className={`h-2.5 w-9/12 rounded-full ${dark ? 'bg-white/10' : 'bg-surface-2'}`} />
      </div>
      {children}
    </div>
  )
}
