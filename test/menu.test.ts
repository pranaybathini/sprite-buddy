import { describe, expect, it } from 'vitest';
import { safeHref } from '../src/elements/menu';

describe('safeHref', () => {
  it('allows web addresses and paths on the site', () => {
    for (const href of ['/buddy-lab', 'buddy-lab.html', 'https://example.com/lab', 'http://example.com'])
      expect(safeHref(href)).toBe(true);
  });

  it('refuses script and data links, however they are spelled', () => {
    for (const href of ['javascript:alert(1)', ' JaVa\tScRiPt:alert(1)', 'data:text/html,hi', 'vbscript:x'])
      expect(safeHref(href)).toBe(false);
  });
});
