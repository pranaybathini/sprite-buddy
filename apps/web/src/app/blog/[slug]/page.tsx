import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import { Markdown } from '@/components/Markdown'
import { post, posts } from '@/lib/content'
import { site } from '@/lib/site'

export const dynamicParams = false
export const generateStaticParams = () => posts().map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = post((await params).slug)
  return p ? { title: p.title, description: p.description } : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = post((await params).slug)
  if (!p) notFound()
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.description,
          datePublished: p.date,
          author: { '@type': 'Person', name: 'Pranay Bathini', url: site.homeUrl },
          mainEntityOfPage: `${site.url}/blog/${p.slug}`,
        }}
      />
      <Link href="/blog" className="text-sm text-fg-muted underline decoration-accent underline-offset-4 hover:text-fg">
        All posts
      </Link>
      <h1 className="mt-5 mb-3 font-display text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[1.05] font-bold tracking-tight">{p.title}</h1>
      <p className="mb-10 text-sm text-fg-subtle">{p.date}</p>
      <Markdown>{p.body}</Markdown>
    </article>
  )
}
