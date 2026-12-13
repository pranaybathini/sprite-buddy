import type { MetadataRoute } from 'next'
import { docs, posts } from '@/lib/content'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/playground', '/examples', '/lab', '/docs', '/blog', '/roadmap']
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, priority: p === '' ? 1 : 0.8 })),
    ...docs().map((d) => ({ url: `${site.url}/docs/${d.slug}`, priority: 0.7 })),
    ...posts().map((p) => ({ url: `${site.url}/blog/${p.slug}`, priority: 0.6 })),
  ]
}
