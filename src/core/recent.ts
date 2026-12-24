/** What a visitor searched for lately, kept only in their own browser so the search can offer it again. */
export const RECENT_KEY = 'sprite-buddy:recent-searches';
const MAX_ENTRIES = 5;
const MAX_CHARS = 100;

/** Only short text survives, whatever else was written under the key. */
function clean(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const value of raw.slice(0, 50)) {
    if (typeof value !== 'string') continue;
    const text = value.trim().slice(0, MAX_CHARS);
    if (text) seen.add(text);
    if (seen.size === MAX_ENTRIES) break;
  }
  return [...seen];
}

export function recentSearches(): string[] {
  try {
    return clean(JSON.parse(localStorage.getItem(RECENT_KEY) ?? 'null'));
  } catch {
    return [];
  }
}

export function rememberSearch(query: string) {
  const text = query.trim().slice(0, MAX_CHARS);
  if (!text) return;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(clean([text, ...recentSearches()])));
  } catch {
    // storage is full or blocked; the search still works without a memory
  }
}

export function forgetSearches() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // nothing to clear
  }
}
