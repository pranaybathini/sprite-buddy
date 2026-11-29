import type { Pet } from '../src/core/types';
import { rowsFromCounts } from '../src/core/analyze';

export const COUNTS = [6, 8, 8, 4, 5, 8, 6, 6, 6];
export const makePet = (over: Partial<Pet> = {}): Pet => ({
  id: 't',
  name: 'T',
  sheet: '/t.webp',
  frame: { w: 192, h: 208 },
  cols: 8,
  rowCount: 11,
  rows: rowsFromCounts(COUNTS),
  ...over,
});

/** Serves JSON by URL path, 404 for anything else. */
export const serve = (files: Record<string, unknown>) => async (input: string | URL) => {
  const path = new URL(String(input), 'http://localhost/').pathname;
  return path in files ? new Response(JSON.stringify(files[path])) : new Response('', { status: 404 });
};
