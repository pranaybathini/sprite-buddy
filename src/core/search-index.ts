import { cleanEntries, type SearchEntry } from './own-search';
import { readLimited, withTimeout } from './limits';

/** More than a visitor may keep, because a site owner wrote this list, but still bounded. */
export const MAX_INDEX_ENTRIES = 200;

const loaded = new Map<string, Promise<SearchEntry[]>>();

/**
 * Fetches a search index from a host the site owner picked: a JSON list of `{ path, title, hint }`,
 * or an object with an `entries` list. Only paths on this site are kept. Read once per address.
 */
export function fetchSearchIndex(url: string): Promise<SearchEntry[]> {
  let pending = loaded.get(url);
  if (!pending) {
    pending = (async () => {
      const res = await withTimeout(fetch(url));
      if (!res.ok) throw new Error(`Could not fetch ${url} (${res.status}).`);
      const data: unknown = JSON.parse(await withTimeout(readLimited(res)));
      const list = data && typeof data === 'object' && !Array.isArray(data) && 'entries' in data ? data.entries : data;
      return cleanEntries(list, MAX_INDEX_ENTRIES);
    })();
    // a failure is not remembered, so a later try can work
    pending.catch(() => loaded.delete(url));
    loaded.set(url, pending);
  }
  return pending;
}

/** Forgets what was fetched, so the next search reads the index again. */
export function forgetSearchIndex() {
  loaded.clear();
}
