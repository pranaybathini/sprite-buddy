import { readLimited, withTimeout } from './limits';
import { linesFor, parseLines, type Lines } from './paths';

/** Fetches and cleans a lines file from a host the site owner picked. */
export async function fetchLines(url: string): Promise<Lines> {
  const res = await withTimeout(fetch(url));
  if (!res.ok) throw new Error(`Could not fetch ${url} (${res.status}).`);
  // a lines file is a few kilobytes; stop reading a bigger one, whatever it says about its size
  return parseLines(JSON.parse(await withTimeout(readLimited(res))));
}

/** Combines sets of lines. A page that appears in a later set replaces the same page from an earlier one. */
export function mergeLines(...sets: Lines[]): Lines {
  const out: Lines = {};
  for (const set of sets) for (const [key, list] of Object.entries(set)) out[key] = list;
  return out;
}

/**
 * One line for this page, never the one just said. Pages with no lines of their own,
 * and pages that match nothing, get a random line from everything the pet can say.
 */
export function chooseLine(lines: Lines, path: string, again: boolean, last = ''): string | undefined {
  const page = linesFor(lines, path);
  const idle = lines.idle ?? [];
  const useIdle = again && idle.length > 0 && page.length > 0 && Math.random() < 0.6;
  const pool = useIdle ? idle : page.length ? page : Object.values(lines).flat();
  const fresh = pool.length > 1 ? pool.filter((line) => line !== last) : pool;
  return fresh[Math.floor(Math.random() * fresh.length)];
}
