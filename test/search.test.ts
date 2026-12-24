// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import type { SpriteBuddyElement } from '../src/element';
import { cleanEntries, getSearchEntries, MAX_ENTRIES, setSearchEntries } from '../src/core/own-search';
import { getSettings, resetSettings, saveSettings } from '../src/core/settings';
import { fetchSearchIndex, forgetSearchIndex, MAX_INDEX_ENTRIES } from '../src/core/search-index';
import { forgetPages } from '../src/elements/pages';
import { mergeEntries, rankEntries, searchPalette } from '../src/elements/search';
import { COUNTS, serve } from './helpers';

const files = {
  '/pets/index.json': { pets: [{ id: 'a', name: 'A' }] },
  '/pets/a/pet.json': { id: 'a', displayName: 'A', spriteVersionNumber: 2, frameCounts: COUNTS },
};
const $ = <T extends Element = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector(selector) as T;
const all = (el: Element, selector: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(selector)];

beforeEach(() => {
  forgetPages();
  forgetSearchIndex();
  vi.stubGlobal('fetch', serve(files));
  vi.stubGlobal('requestIdleCallback', (fn: () => void) => setTimeout(fn, 0));
});
afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  resetSettings();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('search entries the visitor keeps', () => {
  it('keeps site paths only, trims text, drops duplicates and stops at the limit', () => {
    const cleaned = cleanEntries([
      { path: '/a', title: '  Alpha  ', hint: 'x'.repeat(500) },
      { path: '/a', title: 'again' },
      { path: 'javascript:alert(1)', title: 'bad' },
      { path: 'https://evil.example', title: 'bad' },
      { path: '/b' },
      null,
      7,
      ...Array.from({ length: 80 }, (_, i) => ({ path: `/p${i}`, title: 't' })),
    ]);
    expect(cleaned[0]).toEqual({ path: '/a', title: 'Alpha', hint: 'x'.repeat(80) });
    expect(cleaned[1]).toEqual({ path: '/b', title: '/b', hint: '' });
    expect(cleaned).toHaveLength(MAX_ENTRIES);
    expect(cleaned.some((e) => !e.path.startsWith('/'))).toBe(false);
    expect(cleanEntries('nope')).toEqual([]);
  });

  it('saves, re-checks what storage holds, and works when storage is blocked', () => {
    expect(setSearchEntries([{ path: '/pricing', title: 'Plans', hint: '' }])).toHaveLength(1);
    expect(getSearchEntries()[0].title).toBe('Plans');
    localStorage.setItem('sprite-buddy:search', '{broken');
    expect(getSearchEntries()).toEqual([]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    setSearchEntries([{ path: '/kept', title: 'Kept', hint: '' }]);
    expect(getSearchEntries()[0].path).toBe('/kept');
    setSearchEntries([]);
  });
});

describe('ranking and merging', () => {
  const entries = [
    { path: '/blog', title: 'Writing', hint: '/blog' },
    { path: '/about', title: 'About me', hint: '/about' },
    { path: '/x', title: 'Reabout', hint: '/x' },
  ];

  it('puts titles that start with the words first, then titles that contain them, then paths', () => {
    expect(rankEntries(entries, 'abo').map((e) => e.path)).toEqual(['/about', '/x']);
    expect(rankEntries(entries, 'blog').map((e) => e.path)).toEqual(['/blog']);
    expect(rankEntries(entries, 'zzz')).toEqual([]);
    expect(rankEntries(entries, '  ')).toBe(entries);
  });

  it('lets the visitor rename a found page and add others', () => {
    const merged = mergeEntries(
      [{ path: '/blog', label: 'Blog' }],
      [
        { path: '/blog', title: 'Writing', hint: '' },
        { path: '/new', title: 'New', hint: 'fresh' },
      ],
    );
    expect(merged).toEqual([
      { path: '/blog', title: 'Writing', hint: '/blog' },
      { path: '/new', title: 'New', hint: 'fresh' },
    ]);
  });
});

describe('where the search opens', () => {
  const placed = (width: number, height: number, left: number, top: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { value: width, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: height, configurable: true });
    const palette = searchPalette({ go: () => {}, close: () => {} });
    palette.place({ left, top, right: left + 104, bottom: top + 113, width: 104, height: 113 } as DOMRect);
    const { style } = palette.element.querySelector<HTMLElement>('.sheet')!;
    const list = palette.element.querySelector<HTMLElement>('ul')!.style.maxHeight;
    return { top: style.top, bottom: style.bottom, list, front: palette.element.classList.contains('front') };
  };
  afterEach(() => {
    Reflect.deleteProperty(document.documentElement, 'clientWidth');
    Reflect.deleteProperty(document.documentElement, 'clientHeight');
  });

  it('rests above the buddy, or below it near the top', () => {
    expect(placed(1000, 700, 880, 530)).toEqual({ top: '', bottom: '144px', list: '320px', front: false });
    expect(placed(1000, 700, 880, 16)).toEqual({ top: '137px', bottom: '', list: '320px', front: false });
  });

  it('goes below when the results would not fit above', () => {
    expect(placed(1000, 700, 880, 160)).toEqual({ top: '281px', bottom: '', list: '307px', front: false });
  });

  it('opens at the top in front of the buddy when the window is too short for either', () => {
    expect(placed(640, 300, 508, 127)).toEqual({ top: '8px', bottom: '', list: '202px', front: true });
    expect(placed(640, 300, 508, 0)).toEqual({ top: '8px', bottom: '', list: '202px', front: true });
  });
});

describe('the dock and the page search on the buddy', () => {
  beforeEach(() => localStorage.clear());

  const ready = async (attrs = '') => {
    document.body.innerHTML = `<a href="/pricing">Plans</a><a href="/blog">Blog</a><sprite-buddy ${attrs}></sprite-buddy>`;
    const el = document.querySelector('sprite-buddy') as SpriteBuddyElement;
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
    return el;
  };
  const press = (init: KeyboardEventInit) =>
    window.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init }));
  const type = (el: Element, value: string) => {
    const input = $<HTMLInputElement>(el, '.mage input');
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('has search and settings buttons, and a paw that only appears with a lab to link to', async () => {
    const el = await ready();
    expect(all(el, '.dock button').map((b) => b.dataset.key)).toEqual(['search', 'chat', 'settings']);
    expect($<HTMLElement>(el, '.dock [data-key="chat"]').hidden).toBe(true);
    expect($<HTMLElement>(el, '.dock [data-key="lab"]').hidden).toBe(true);
    expect($(el, '[data-key="search"]').dataset.tip).toMatch(/^Search \(/);
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel .hero')).toBeTruthy();
    expect($(el, '.panel [data-key="wander"]')).toBeTruthy();
    // one pet is nothing to choose from
    expect($(el, '.panel .companions')).toBeNull();
    expect($(el, '[data-key="settings"]').getAttribute('aria-expanded')).toBe('true');
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel')).toBeNull();
    expect($(el, '[data-key="settings"]').getAttribute('aria-expanded')).toBe('false');
    el.setAttribute('lab-url', '/lab');
    await vi.waitFor(() => expect($<HTMLElement>(el, '.dock [data-key="lab"]').hidden).toBe(false));
    expect($(el, '.dock [data-key="lab"]').getAttribute('href')).toBe('/lab');
    el.setAttribute('lab-url', 'javascript:alert(1)');
    await vi.waitFor(() => expect($<HTMLElement>(el, '.dock [data-key="lab"]').hidden).toBe(true));
  });

  it('opens with Ctrl+K, lists the site pages, filters, and goes to a path unless the page handles it', async () => {
    const el = await ready();
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      assign,
      pathname: '/',
    });
    press({ ctrlKey: true, code: 'KeyK' });
    await vi.waitFor(() => expect(all(el, '.mage .result').length).toBe(3));
    type(el, 'plan');
    expect(all(el, '.mage .result strong').map((s) => s.textContent)).toEqual(['Plans']);
    $(el, '.mage').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    expect(assign).toHaveBeenCalledWith('/pricing');
    expect($(el, '.mage')).toBeNull();

    const handled = vi.fn((e: Event) => e.preventDefault());
    el.addEventListener('buddy-navigate', handled);
    press({ metaKey: true, code: 'KeyK' });
    await vi.waitFor(() => expect(all(el, '.mage .result.page').length).toBe(3));
    // what was searched for is offered again, above the pages
    expect(all(el, '.mage .result.recent').map((r) => r.textContent)).toEqual(['plan']);
    all(el, '.mage .result.page')[2].click();
    expect(handled).toHaveBeenCalledOnce();
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it('moves with the arrow keys, says when nothing matches, and closes with Escape or the backdrop', async () => {
    const el = await ready();
    $(el, '[data-key="search"]').click();
    await vi.waitFor(() => expect(all(el, '.mage .result').length).toBe(3));
    const key = (k: string) =>
      $(el, '.mage').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }));
    const selected = () => all(el, '.mage .result').findIndex((r) => r.getAttribute('aria-selected') === 'true');
    expect(selected()).toBe(0);
    key('ArrowDown');
    expect(selected()).toBe(1);
    key('ArrowUp');
    key('ArrowUp');
    expect(selected()).toBe(2);
    key('ArrowDown');
    expect(selected()).toBe(0);
    type(el, 'zzz');
    expect($(el, '.mage .none').textContent).toBe('Nothing matches “zzz”.');
    key('Escape');
    expect($(el, '.mage')).toBeNull();
    press({ ctrlKey: true, code: 'KeyK' });
    $(el, '.mage .backdrop').click();
    expect($(el, '.mage')).toBeNull();
  });

  it('puts the box on top, hides raw paths, marks what matched and offers pages before anything is typed', async () => {
    setSearchEntries([{ path: '/writing', title: 'Writing', hint: 'my posts' }]);
    const el = await ready();
    $(el, '[data-key="search"]').click();
    await vi.waitFor(() => expect(all(el, '.mage .result').length).toBe(4));
    const sheet = $(el, '.mage .sheet');
    expect(sheet.firstElementChild!.classList.contains('bar')).toBe(true);
    expect($(el, '.mage .group').textContent).toBe('Suggested');
    // a path that only repeats the address is not shown; a hint that says more is
    expect(all(el, '.mage .result small').map((n) => n.textContent)).toEqual(['my posts']);
    type(el, 'WRIT');
    expect($(el, '.mage .result mark').textContent).toBe('Writ');
    expect($(el, '.mage .result strong').textContent).toBe('Writing');
  });

  it('fills the box from a recent search instead of leaving, and can be cleared by typing', async () => {
    const el = await ready();
    press({ ctrlKey: true, code: 'KeyK' });
    await vi.waitFor(() => expect(all(el, '.mage .result').length).toBe(3));
    type(el, 'plan');
    $(el, '.mage').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    press({ ctrlKey: true, code: 'KeyK' });
    await vi.waitFor(() => expect(all(el, '.mage .result.page').length).toBe(3));
    expect($(el, '.mage .group').textContent).toBe('Recent');
    $(el, '.mage .result.recent').click();
    expect($<HTMLInputElement>(el, '.mage input').value).toBe('plan');
    expect(all(el, '.mage .result strong').map((s) => s.textContent)).toEqual(['Plans']);
    expect($(el, '.mage')).toBeTruthy();
  });

  it('offers a page once: not again under Suggested when a recent search is the same words', async () => {
    const el = await ready();
    localStorage.setItem('sprite-buddy:recent-searches', JSON.stringify(['plans', 'blog', 'something else']));
    $(el, '[data-key="search"]').click();
    await vi.waitFor(() => expect(all(el, '.mage .result.page').length).toBeGreaterThan(0));
    expect(all(el, '.mage .result.recent')).toHaveLength(3);
    expect(all(el, '.mage .result.page').map((n) => n.textContent)).toEqual(['Home']);
  });

  it('the pet looks through its magnifier while the search is open, and is sorry when nothing matches', async () => {
    const el = await ready();
    const play = vi.spyOn(el, 'play');
    $(el, '[data-key="search"]').click();
    await vi.waitFor(() => expect(all(el, '.mage .result').length).toBe(3));
    expect(play).toHaveBeenCalledWith('review', expect.any(Number));
    type(el, 'zzz');
    expect(play).toHaveBeenLastCalledWith('failed', expect.any(Number));
    type(el, 'plan');
    expect(play).toHaveBeenLastCalledWith('review', expect.any(Number));
    $(el, '.mage').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    expect(play).toHaveBeenLastCalledWith('idle');
    expect($(el, '.buddy').classList.contains('searching')).toBe(false);
  });

  it('shows the visitor’s own results, and the shortcut and button obey the Page search setting', async () => {
    setSearchEntries([{ path: '/blog', title: 'Writing', hint: 'my posts' }]);
    const el = await ready();
    press({ ctrlKey: true, code: 'KeyK' });
    await vi.waitFor(() => expect(all(el, '.mage .result strong').map((s) => s.textContent)).toContain('Writing'));
    press({ ctrlKey: true, code: 'KeyK' });
    expect($(el, '.mage')).toBeNull();
    saveSettings({ search: false });
    await vi.waitFor(() => expect($(el, '[data-key="search"]').hidden).toBe(true));
    press({ ctrlKey: true, code: 'KeyK' });
    expect($(el, '.mage')).toBeNull();
    expect(getSettings().search).toBe(false);
  });
});

describe('customizing the search in the lab', () => {
  it('adds, renames and removes results, and rejects a path that is not one', async () => {
    document.body.innerHTML = '<a href="/pricing">Plans</a><buddy-lab pet="a" pets="/pets/index.json"></buddy-lab>';
    const lab = document.querySelector('buddy-lab')!;
    await vi.waitFor(() => expect($(lab, '[part="search"] p:last-child').textContent).toContain('2 pages found'));
    const S = '[part="search"]';
    const add = () => $(lab, `${S} .row.between .btn`);
    const rows = () => all(lab, `${S} .entry`);
    const fields = () => all(lab, `${S} .entry input`) as HTMLInputElement[];
    const type = (input: HTMLInputElement, value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const save = () => $(lab, `${S} form`).dispatchEvent(new Event('submit', { cancelable: true }));
    add().click();
    type(fields()[0], 'Plans and prices');
    type(fields()[1], '/pricing');
    save();
    expect(getSearchEntries()).toEqual([{ path: '/pricing', title: 'Plans and prices', hint: '' }]);
    expect($(lab, `${S} .note`).textContent).toContain('Saved 1 result');
    add().click();
    type(fields()[2], 'Bad');
    type(fields()[3], 'not a path');
    save();
    expect($(lab, `${S} .note`).textContent).toContain('starts with /');
    expect(getSearchEntries()).toHaveLength(1);
    all(lab, `${S} .iconbtn`)[1].click();
    expect(rows()).toHaveLength(1);
    $(lab, `${S} .actions .btn:not(.primary)`).click();
    expect(getSearchEntries()).toEqual([]);
    expect(rows()).toHaveLength(0);
    $(lab, '[data-key="search"]').click();
    expect(getSettings().search).toBe(false);
  });
});

describe('a search index from the site', () => {
  it('reads a list or an entries object, keeps site paths only, and reads each address once', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            entries: [
              { path: '/a', title: 'A' },
              { path: 'https://x.example', title: 'X' },
            ],
          }),
        ),
    );
    vi.stubGlobal('fetch', fetcher);
    expect(await fetchSearchIndex('/i.json')).toEqual([{ path: '/a', title: 'A', hint: '' }]);
    await fetchSearchIndex('/i.json');
    expect(fetcher).toHaveBeenCalledTimes(1);
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify([{ path: '/b', title: 'B' }])));
    expect(await fetchSearchIndex('/list.json')).toHaveLength(1);
  });

  it('is bounded, and a failure can be tried again', async () => {
    vi.stubGlobal(
      'fetch',
      async () => new Response(JSON.stringify(Array.from({ length: 500 }, (_, i) => ({ path: `/p${i}`, title: 't' })))),
    );
    expect(await fetchSearchIndex('/big.json')).toHaveLength(MAX_INDEX_ENTRIES);
    vi.stubGlobal('fetch', serve({}));
    await expect(fetchSearchIndex('/gone.json')).rejects.toThrow(/404/);
    vi.stubGlobal('fetch', serve({ '/gone.json': [{ path: '/back', title: 'Back' }] }));
    expect(await fetchSearchIndex('/gone.json')).toHaveLength(1);
  });

  it('shows in the search under the visitor’s own results, which can rename it', async () => {
    vi.stubGlobal('fetch', serve({ ...files, '/index.json': [{ path: '/docs', title: 'Docs', hint: 'guides' }] }));
    setSearchEntries([{ path: '/docs', title: 'Manual', hint: '' }]);
    document.body.innerHTML = '<sprite-buddy search-index="/index.json"></sprite-buddy>';
    const el = document.querySelector('sprite-buddy')!;
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
    window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, code: 'KeyK' }));
    await vi.waitFor(() => expect(all(el, '.mage .result strong').map((s) => s.textContent)).toContain('Manual'));
    expect(all(el, '.mage .result strong').map((s) => s.textContent)).not.toContain('Docs');
  });
});

describe('the features attribute', () => {
  const mount = async (html: string) => {
    document.body.innerHTML = html;
    const el = document.body.firstElementChild!;
    await vi.waitFor(() => expect($(el, '.pet, .tile')).toBeTruthy());
    return el;
  };

  it('removes search completely when it is left out', async () => {
    const el = await mount('<sprite-buddy features="talk"></sprite-buddy>');
    expect($(el, '[data-key="search"]').hidden).toBe(true);
    window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, code: 'KeyK' }));
    expect($(el, '.mage')).toBeNull();
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel [data-key="search"]')).toBeNull();
  });

  it('keeps the buddy quiet when talk is left out, but lets a developer call say()', async () => {
    vi.stubGlobal('fetch', serve({ ...files, '/l.json': { '*': ['hello'] } }));
    const el = await mount('<sprite-buddy features="search" lines="/l.json"></sprite-buddy>');
    await new Promise((done) => setTimeout(done, 2200));
    expect($(el, '.bubble')).toBeNull();
    (el as SpriteBuddyElement).say('from the page');
    expect($(el, '.bubble .text').textContent).toBe('from the page');
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel [data-key="talk"]')).toBeNull();
  });

  it('hides the matching toggles and sections in the lab', async () => {
    const lab = await mount('<buddy-lab pet="a" pets="/pets/index.json" features=""></buddy-lab>');
    await vi.waitFor(() => expect($(lab, '[data-key="reset"]')).toBeTruthy());
    expect($(lab, '[data-key="wander"]')).toBeNull();
    expect($(lab, '[data-key="talk"]')).toBeNull();
    expect($(lab, '[data-key="search"]')).toBeNull();
    expect($<HTMLElement>(lab, '[part="search"]').hidden).toBe(true);
    expect($<HTMLElement>(lab, '[part="speech"]').hidden).toBe(true);
    expect([...lab.shadowRoot!.querySelectorAll<HTMLElement>('[data-feature="search"]')].every((e) => e.hidden)).toBe(
      true,
    );
    lab.setAttribute('features', 'search talk shortcuts');
    await vi.waitFor(() => expect($(lab, '[data-key="search"]')).toBeTruthy());
    expect($<HTMLElement>(lab, '[part="search"]').hidden).toBe(false);
    expect([...lab.shadowRoot!.querySelectorAll<HTMLElement>('[data-feature="search"]')].some((e) => e.hidden)).toBe(
      false,
    );
  });
});
