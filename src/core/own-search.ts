/** A search result the visitor added or renamed, kept in their browser. */
export interface SearchEntry {
  /** A path on this site. */
  path: string;
  title: string;
  hint: string;
}

export const SEARCH_ENTRIES_KEY = 'sprite-buddy:search';
const EVENT = 'sprite-buddy:search';
export const MAX_ENTRIES = 30;

/** Used when storage is blocked, so entries still last for this visit. */
let memory: SearchEntry[] | null = null;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Keeps only what fits the limits. Storage can be written by other scripts, so it is checked on every read. */
export function cleanEntries(raw: unknown, max = MAX_ENTRIES): SearchEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SearchEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const { path, title, hint } = item as Record<string, unknown>;
    const p = text(path, 200);
    if (!/^\/\S*$/.test(p) || seen.has(p)) continue;
    seen.add(p);
    out.push({ path: p, title: text(title, 60) || p, hint: text(hint, 80) });
    if (out.length === max) break;
  }
  return out;
}

export function getSearchEntries(): SearchEntry[] {
  if (memory) return memory;
  try {
    return cleanEntries(JSON.parse(localStorage.getItem(SEARCH_ENTRIES_KEY) ?? 'null'));
  } catch {
    return [];
  }
}

/** Replaces the visitor's entries. Rows without a valid path are dropped; the saved list is returned. */
export function setSearchEntries(entries: SearchEntry[]): SearchEntry[] {
  const next = cleanEntries(entries);
  try {
    localStorage.setItem(SEARCH_ENTRIES_KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = next;
  }
  window.dispatchEvent(new Event(EVENT));
  return next;
}

/** Runs `fn` when entries change here or in another tab. Returns an unsubscribe function. */
export function onSearchEntries(fn: () => void) {
  const other = (e: StorageEvent) => (e.key === SEARCH_ENTRIES_KEY || e.key === null) && fn();
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', other);
  };
}
