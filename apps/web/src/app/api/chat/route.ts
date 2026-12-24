import { answerTo, VOICES } from '@/lib/replies'

// The buddy sends at most 20 messages of 2,000 characters, so nothing real is larger than this.
const MAX_BODY = 256 * 1024
const THINKING = 500
const PER_WORD = 22

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** What the visitor asked last, or an empty text when the body is not a conversation. */
function lastQuestion(body: string): string {
  try {
    const { messages } = JSON.parse(body) as { messages?: { role?: unknown; content?: unknown }[] }
    const last = messages?.at(-1)
    return last?.role === 'user' && typeof last.content === 'string' ? last.content.slice(0, 2000) : ''
  } catch {
    return ''
  }
}

/**
 * The chat of this site. It answers with prepared text (see lib/replies) in the way the buddy expects from any
 * endpoint: plain text that arrives piece by piece. A site with a model would call it here instead.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY) return new Response('Too large', { status: 413 })
  const question = lastQuestion(await request.text())
  if (!question.trim()) return new Response('Bad request', { status: 400 })

  const { origin: self, searchParams } = new URL(request.url)
  // behind a proxy the server may not know its own public address, and the browser does (a sandboxed frame says "null")
  const sent = request.headers.get('origin')
  const origin = sent?.startsWith('http') ? sent : self
  const about = searchParams.get('about') ?? ''
  const voice = Object.hasOwn(VOICES, about) ? VOICES[about as keyof typeof VOICES] : VOICES.blip
  // the buddy only follows full addresses
  const text = answerTo(question, voice).replaceAll('](/', `](${origin}/`)

  const encoder = new TextEncoder()
  let left = false
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      await wait(THINKING)
      for (const piece of text.split(/(?<=\s)/)) {
        if (left) return
        controller.enqueue(encoder.encode(piece))
        await wait(PER_WORD)
      }
      controller.close()
    },
    cancel: () => void (left = true),
  })
  return new Response(stream, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })
}
