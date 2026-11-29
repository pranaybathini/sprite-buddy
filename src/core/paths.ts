/** Matches `text` against `pattern` where `*` stands for any run of characters. Linear memory, no regex. */
function glob(pattern: string, text: string) {
  let p = 0;
  let t = 0;
  let star = -1;
  let resume = 0;
  while (t < text.length) {
    if (p < pattern.length && pattern[p] === '*') {
      star = p++;
      resume = t;
    } else if (p < pattern.length && pattern[p] === text[t]) {
      p++;
      t++;
    } else if (star >= 0) {
      p = star + 1;
      t = ++resume;
    } else return false;
  }
  while (pattern[p] === '*') p++;
  return p === pattern.length;
}

/** Matches a path against a pattern where `*` stands for any run of characters. */
export function matchPath(pattern: string, path: string) {
  // a plain scan keeps a hostile pattern from making the page wait, which a regular expression would not
  const p = pattern.trim();
  return glob(p, path) || glob(`${p}/`, path);
}

const MAX_KEYS = 500;
const MAX_KEY_LENGTH = 200;
const MAX_LINE_LENGTH = 200;
/** Most lines kept for one page. */
export const MAX_LINES_PER_KEY = 20;

export type Lines = Record<string, string[]>;

/** Keeps only the arrays of non-empty strings from an untrusted lines file. */
export function parseLines(body: unknown): Lines {
  const out: Lines = {};
  if (!body || typeof body !== 'object') return out;
  for (const [key, value] of Object.entries(body).slice(0, MAX_KEYS)) {
    if (!Array.isArray(value) || key === '__proto__' || key.length > MAX_KEY_LENGTH) continue;
    const list = value
      .filter((v): v is string => typeof v === 'string' && !!v.trim())
      .map((v) => v.slice(0, MAX_LINE_LENGTH))
      .slice(0, MAX_LINES_PER_KEY);
    if (list.length) out[key] = list;
  }
  return out;
}

/** Turns the visitor's text into speech lines: one per row, blank rows dropped, each kept short. */
export function parseOwnLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim().slice(0, MAX_LINE_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_LINES_PER_KEY);
}

/** The key whose lines apply to a page: the longest matching pattern wins. `idle` is never matched as a path. */
export function keyFor(lines: Lines, path: string): string | undefined {
  return Object.keys(lines)
    .filter((k) => k !== 'idle' && matchPath(k, path))
    .sort((a, b) => b.replace(/\*/g, '').length - a.replace(/\*/g, '').length)[0];
}

/** The lines for a page. */
export function linesFor(lines: Lines, path: string): string[] {
  const key = keyFor(lines, path);
  return key ? lines[key] : [];
}

/**
 * Which of 16 clockwise directions (0 is up) an offset points to,
 * or null inside the dead zone around the pet.
 */
export function lookDirection(dx: number, dy: number, deadZone: number): number | null {
  if (Math.hypot(dx, dy) < deadZone) return null;
  const degrees = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return Math.round(((degrees + 360) % 360) / 22.5) % 16;
}
