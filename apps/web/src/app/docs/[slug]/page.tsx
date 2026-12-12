import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Markdown } from '@/components/Markdown'
import { doc, docs } from '@/lib/content'

export const dynamicParams = false
export const generateStaticParams = () => docs().map((d) => ({ slug: d.slug }))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = doc((await params).slug)
  return d ? { title: d.title, description: d.description } : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = doc((await params).slug)
  if (!d) notFound()
  return (
    <article>
      <h1 className="mb-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02] font-bold tracking-tight">{d.title}</h1>
      <p className="mb-8 max-w-[60ch] text-lg leading-8 text-fg-muted">{d.description}</p>
      <Markdown>{d.body}</Markdown>
    </article>
  )
}
