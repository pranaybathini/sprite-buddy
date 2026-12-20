import { queue, readTextStream, withTimeout } from './limits';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const MAX_CHAT_MESSAGES = 20;
export const MAX_CHAT_CHARS = 2000;
/** The whole answer, from sending to the last word. */
const CHAT_TIMEOUT_MS = 60_000;

// one answer at a time, so a visitor cannot start a pile of requests
const one = queue(1);

/** The newest messages the endpoint will accept, each cut short. Only the visitor and the pet can speak. */
export function trimMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .slice(-MAX_CHAT_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHAT_CHARS) }));
}

/**
 * The address of the chat endpoint, or null when it is not safe to send a conversation there: only
 * https, a path on this site, or a local server while developing.
 */
export function chatEndpoint(raw: string | null, pageOrigin: string): string | null {
  if (!raw || raw.startsWith('//')) return null;
  try {
    const url = new URL(raw, pageOrigin);
    const local = url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
    return url.protocol === 'https:' || local ? url.href : null;
  } catch {
    return null;
  }
}

/** Sends the conversation and passes the reply to `onText` as it arrives. */
export function sendChat(
  url: string,
  messages: ChatMessage[],
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<void> {
  return one(async () => {
    signal.throwIfAborted();
    const request = new AbortController();
    // rejects at once on abort, so the line is free even if the request itself does not notice
    const aborted = new Promise<never>((_, reject) =>
      request.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {
        once: true,
      }),
    );
    const stop = () => request.abort();
    signal.addEventListener('abort', stop, { once: true });
    try {
      await Promise.race([
        aborted,
        withTimeout(
          (async () => {
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ messages: trimMessages(messages) }),
              credentials: 'omit',
              signal: request.signal,
            });
            if (!res.ok) throw new Error(`The chat service answered ${res.status}.`);
            await readTextStream(res, onText);
          })(),
          CHAT_TIMEOUT_MS,
        ),
      ]);
    } catch (e) {
      request.abort();
      throw e;
    } finally {
      signal.removeEventListener('abort', stop);
    }
  });
}
