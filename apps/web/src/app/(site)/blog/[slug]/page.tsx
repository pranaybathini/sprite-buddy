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
  return p ? { title: p.title, description: p.description, openGraph: { images: p.cover ? [p.cover] : undefined } } : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = post(slug)
  if (!p) notFound()
  const others = posts().filter((x) => x.slug !== slug).slice(0, 2)
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, image: p.cover ? `${site.url}${p.cover}` : undefined, author: { '@type': 'Person', name: 'Pranay Bathini', url: site.homeUrl }, mainEntityOfPage: `${site.url}/blog/${p.slug}` }} />
      <Link href="/blog" className="link text-sm text-fg-muted">All stories</Link>
      <h1 className="mt-5 mb-3 font-display text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[1.04] font-bold tracking-tight">{p.title}</h1>
      <p className="text-sm text-fg-subtle">{p.date} · {p.minutes} min read</p>
      {/* most posts show the picture where they talk about it, and once is enough */}
      {p.cover && !p.body.includes(p.cover) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover} alt="" className="sticker mt-8 w-full overflow-hidden object-cover" />
      )}
      <div className="mt-10"><Markdown>{p.body}</Markdown></div>
      <aside className="sticker mt-16 grid gap-3 bg-accent-soft p-6">
        <p className="font-display text-xl font-bold">Want to try it?</p>
        <p className="leading-7 text-fg-muted">The playground has a live buddy, so you can change an option and see the result before you install anything.</p>
        <div className="flex flex-wrap gap-3"><Link href="/playground" className="btn !min-h-11">Open the playground</Link><Link href="/docs/getting-started" className="btn btn-quiet !min-h-11">Read the docs</Link></div>
      </aside>
      {others.length > 0 && (
        <div className="mt-14">
          <h2 className="pixel text-sm text-pop">Keep reading</h2>
          <ul className="mt-4 grid gap-3">
            {others.map((o) => <li key={o.slug}><Link href={`/blog/${o.slug}`} className="link font-semibold">{o.title}</Link></li>)}
          </ul>
        </div>
      )}
    </article>
  )
}
