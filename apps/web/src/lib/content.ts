import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

export type Doc = { slug: string; title: string; description: string; order: number; body: string; date?: string }

const dir = (kind: 'docs' | 'blog') => path.join(process.cwd(), 'content', kind)

function read(kind: 'docs' | 'blog'): Doc[] {
  return fs
    .readdirSync(dir(kind))
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir(kind), file), 'utf8'))
      return {
        slug: file.replace(/\.md$/, ''),
        title: String(data.title),
        description: String(data.description ?? ''),
        order: Number(data.order ?? 99),
        date: data.date ? new Date(data.date).toISOString().slice(0, 10) : undefined,
        body: content,
      }
    })
}

export const docs = () => read('docs').sort((a, b) => a.order - b.order)
export const posts = () => read('blog').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
export const doc = (slug: string) => docs().find((d) => d.slug === slug)
export const post = (slug: string) => posts().find((d) => d.slug === slug)
