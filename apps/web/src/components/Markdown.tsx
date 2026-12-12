import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import Link from 'next/link'

/** Renders a markdown body with the site's prose styles. Internal links use the router. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-sb">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={{
          a: ({ href = '', children: c }) =>
            href.startsWith('/') ? (
              <Link href={href}>{c}</Link>
            ) : (
              <a href={href} rel="noopener">
                {c}
              </a>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
