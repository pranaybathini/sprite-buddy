// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { RECENT_KEY, forgetSearches, recentSearches, rememberSearch } from '../src/core/recent';

beforeEach(() => localStorage.clear());

describe('recent searches', () => {
  it('starts empty and remembers what was searched, newest first', () => {
    expect(recentSearches()).toEqual([]);
    rememberSearch('pricing');
    rememberSearch('install');
    expect(recentSearches()).toEqual(['install', 'pricing']);
  });

  it('keeps one copy of a repeated search and moves it to the front', () => {
    for (const q of ['a', 'b', 'a']) rememberSearch(q);
    expect(recentSearches()).toEqual(['a', 'b']);
  });

  it('ignores blanks and keeps only the latest five of at most 100 characters', () => {
    rememberSearch('   ');
    for (let i = 0; i < 8; i++) rememberSearch(`q${i}`);
    rememberSearch('x'.repeat(300));
    const list = recentSearches();
    expect(list).toHaveLength(5);
    expect(list[0]).toBe('x'.repeat(100));
  });

  it('can be cleared', () => {
    rememberSearch('a');
    forgetSearches();
    expect(recentSearches()).toEqual([]);
  });

  it.each([
    ['not json', '{oops'],
    ['an object', '{"a":1}'],
    ['numbers', '[1,2,3]'],
    ['a huge list', JSON.stringify(Array.from({ length: 5000 }, (_, i) => `q${i}`))],
  ])('survives stored data that is %s', (_name, raw) => {
    localStorage.setItem(RECENT_KEY, raw);
    expect(recentSearches().length).toBeLessThanOrEqual(5);
    expect(() => rememberSearch('ok')).not.toThrow();
  });

  it('survives storage that refuses to work', () => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('full');
    };
    try {
      expect(() => rememberSearch('a')).not.toThrow();
    } finally {
      Storage.prototype.setItem = real;
    }
  });
});
