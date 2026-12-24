import { docs, posts } from '@/lib/content'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

/** A plain-text map of the site for AI assistants (llmstxt.org). */
export function GET() {
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    '## Main pages',
    `- [Playground](${site.url}/playground): change every option and copy the code`,
    `- [Examples](${site.url}/examples): six live examples with chat, search, page tips and custom settings`,
    `- [Settings page](${site.url}/lab): the page every visitor gets`,
    `- [Roadmap](${site.url}/roadmap): what is new and what may come next`,
    '',
    '## Docs',
    ...docs().map((d) => `- [${d.title}](${site.url}/docs/${d.slug}): ${d.description}`),
    '',
    '## Blog',
    ...posts().map((p) => `- [${p.title}](${site.url}/blog/${p.slug}): ${p.description}`),
    '',
    `All docs and posts as one file: ${site.url}/llms-full.txt`,
    `Source and issues: ${site.githubUrl}`,
    `npm: ${site.npmUrl}`,
  ]
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
