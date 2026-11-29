import { MAX_LINES_PER_KEY, parseLines, type Lines } from './paths';

/** What a visitor wrote for each pet and page, kept in their browser. */
export const OWN_LINES_KEY = 'sprite-buddy:lines';
const OWN_LINES_EVENT = 'sprite-buddy:lines';
const MAX_PETS = 50;
const MAX_KEYS = 30;

type Store = Record<string, Lines>;

/** Used when storage is blocked, so edits still last for this visit. */
let memory: Store | null = null;

/** Keeps only what fits the limits. Storage can be written by other scripts, so it is checked on every read. */
function clean(raw: unknown): Store {
  const out: Store = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [petId, value] of Object.entries(raw).slice(0, MAX_PETS)) {
    if (petId === '__proto__' || petId.length > 64) continue;
    const lines = parseLines(value);
    const keys = Object.keys(lines).slice(0, MAX_KEYS);
    if (keys.length) out[petId] = Object.fromEntries(keys.map((k) => [k, lines[k]]));
  }
  return out;
}

function read(): Store {
  if (memory) return memory;
  try {
    return clean(JSON.parse(localStorage.getItem(OWN_LINES_KEY) ?? 'null'));
  } catch {
    return {};
  }
}

function write(next: Store) {
  try {
    localStorage.setItem(OWN_LINES_KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = next;
  }
  window.dispatchEvent(new Event(OWN_LINES_EVENT));
}

/** The visitor's own lines for one pet, by page. */
export function getOwnLines(petId: string): Lines {
  return read()[petId] ?? {};
}

/** Saves lines for a page of a pet. Returns false when a limit would be passed. */
export function setOwnLines(petId: string, key: string, lines: string[]): boolean {
  const store = read();
  const mine = store[petId] ?? {};
  if (!(key in mine) && Object.keys(mine).length >= MAX_KEYS) return false;
  if (!(petId in store) && Object.keys(store).length >= MAX_PETS) return false;
  write({ ...store, [petId]: { ...mine, [key]: lines.slice(0, MAX_LINES_PER_KEY) } });
  return true;
}

/** Forgets the visitor's lines for a page, so the site's lines apply again. */
export function removeOwnLines(petId: string, key: string) {
  const { [key]: _gone, ...rest } = getOwnLines(petId);
  const { [petId]: _pet, ...others } = read();
  write(Object.keys(rest).length ? { ...others, [petId]: rest } : others);
}

/** Runs `fn` when lines change here or in another tab. Returns an unsubscribe function. */
export function onOwnLines(fn: () => void) {
  const other = (e: StorageEvent) => (e.key === OWN_LINES_KEY || e.key === null) && fn();
  window.addEventListener(OWN_LINES_EVENT, fn);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener(OWN_LINES_EVENT, fn);
    window.removeEventListener('storage', other);
  };
}

/**
 * Turns what a visitor typed into a page key. `*` and `idle` stand as they are, a path starting
 * with `/` is kept, and anything else (including nothing) means any page, so those lines are random.
 */
export function pageKeyFrom(text: string): { key: string; valid: boolean } {
  const raw = text.trim();
  if (raw === '*' || raw.toLowerCase() === 'idle') return { key: raw === '*' ? '*' : 'idle', valid: true };
  if (raw.length <= 200 && /^\/\S*$/.test(raw)) return { key: raw, valid: true };
  return { key: '*', valid: raw === '' };
}
