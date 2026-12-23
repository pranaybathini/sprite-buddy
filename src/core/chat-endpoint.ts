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
