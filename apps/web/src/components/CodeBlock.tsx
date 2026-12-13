import { highlight, LABEL, resolveLang } from '@/lib/highlight'
import { CopyButton } from './CopyButton'

/** A code sample with a language label, syntax colours, a copy button and sideways scrolling for long lines. */
export function CodeBlock({ code, lang, className = '' }: { code: string; lang?: string; className?: string }) {
  const text = code.replace(/\n$/, '')
  const name = resolveLang(lang)
  return (
    <figure className={`code-block not-prose min-w-0 overflow-hidden rounded-xl bg-code text-code-fg ${className}`}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="text-xs font-medium tracking-wide text-white/55">{name ? LABEL[name] : 'Text'}</span>
        <CopyButton text={text} />
      </div>
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
        <code className="hljs" dangerouslySetInnerHTML={{ __html: highlight(text, lang) }} />
      </pre>
    </figure>
  )
}
