/** Limits for content fetched from a host the page does not control. */
export const MAX_JSON_BYTES = 256 * 1024;
export const MAX_LIST_PETS = 500;
/** The largest spritesheet taken from a host, the same limit the command line uses. */
export const MAX_SHEET_BYTES = 20 * 1024 * 1024;
/** The longest chat reply taken from an endpoint. */
export const MAX_REPLY_BYTES = 32 * 1024;
const FETCH_TIMEOUT_MS = 15_000;

/** Reads a response body, refusing one that is larger than `max` bytes, even when it never says its size. */
export async function readBytes(res: Response, max = MAX_JSON_BYTES): Promise<Uint8Array> {
  if (Number(res.headers.get('content-length')) > max) throw new Error('The response is too large.');
  const reader = res.body?.getReader();
  if (!reader) {
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length > max) throw new Error('The response is too large.');
    return bytes;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      void reader.cancel();
      throw new Error('The response is too large.');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return bytes;
}

/** Reads a response as text, refusing one that is larger than `max` bytes. */
export async function readLimited(res: Response, max = MAX_JSON_BYTES): Promise<string> {
  return new TextDecoder().decode(await readBytes(res, max));
}

/**
 * Reads a body as text while it arrives, so a reply can be shown as it is written. Refuses one larger
 * than `max` bytes. A character split between two chunks is kept whole.
 */
export async function readTextStream(res: Response, onText: (text: string) => void, max = MAX_REPLY_BYTES) {
  if (Number(res.headers.get('content-length')) > max) throw new Error('The response is too large.');
  const reader = res.body?.getReader();
  if (!reader) return onText(await readLimited(res, max));
  const decoder = new TextDecoder();
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      void reader.cancel();
      throw new Error('The response is too large.');
    }
    const text = decoder.decode(value, { stream: true });
    if (text) onText(text);
  }
  const rest = decoder.decode();
  if (rest) onText(rest);
}

/** Rejects when `work` takes longer than `ms`, so a host that never answers cannot hold a load forever. */
export function withTimeout<T>(work: Promise<T>, ms = FETCH_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The request took too long.')), ms);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/** Runs tasks a few at a time, so a long list cannot start hundreds of loads at once. */
export function queue(limit: number) {
  let running = 0;
  const waiting: (() => void)[] = [];
  const next = () => {
    if (running >= limit) return;
    waiting.shift()?.();
  };
  return <T>(task: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      waiting.push(() => {
        running++;
        task()
          .then(resolve, reject)
          .finally(() => {
            running--;
            next();
          });
      });
      next();
    });
}
