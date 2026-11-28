/** Matches a path against a pattern where `*` stands for any run of characters. */
export function matchPath(pattern: string, path: string) {
  const source = pattern.trim().split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${source}/?$`).test(path);
}

export type Lines = Record<string, string[]>;

/** Keeps only the arrays of non-empty strings from an untrusted lines file. */
export function parseLines(body: unknown): Lines {
  const out: Lines = {};
  if (!body || typeof body !== 'object') return out;
  for (const [key, value] of Object.entries(body)) {
    if (!Array.isArray(value)) continue;
    const list = value.filter((v): v is string => typeof v === 'string' && !!v.trim()).map((v) => v.slice(0, 200));
    if (list.length) out[key] = list;
  }
  return out;
}

/** The lines for a page: the longest matching pattern wins. `idle` is never matched as a path. */
export function linesFor(lines: Lines, path: string): string[] {
  const key = Object.keys(lines)
    .filter((k) => k !== 'idle' && matchPath(k, path))
    .sort((a, b) => b.replace(/\*/g, '').length - a.replace(/\*/g, '').length)[0];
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
