// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPet, loadPetList } from '../src/core/load';
import { chooseLine, mergeLines } from '../src/core/lines';
import { getOwnLines, OWN_LINES_KEY, pageKeyFrom, removeOwnLines, setOwnLines } from '../src/core/own-lines';
import { linesFor, lookDirection, matchPath, parseLines, parseOwnLines } from '../src/core/paths';
import { frameKeyframes, PetPlayer, spriteStyle } from '../src/core/player';
import { getSettings, onSettings, resetSettings, saveSettings, SETTINGS_KEY } from '../src/core/settings';
import { durationsFor } from '../src/core/types';
import { COUNTS, makePet, serve } from './helpers';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  resetSettings();
});

describe('loading', () => {
  it('uses frameCounts without reading the image', async () => {
    vi.stubGlobal(
      'fetch',
      serve({ '/pets/a/pet.json': { id: 'a', displayName: 'Ay', spriteVersionNumber: 2, frameCounts: COUNTS } }),
    );
    const pet = await loadPet('/pets/a');
    expect(pet).toMatchObject({
      id: 'a',
      name: 'Ay',
      rowCount: 11,
      sheet: 'http://localhost:3000/pets/a/spritesheet.webp',
    });
    expect(pet.rows.wave.frames).toBe(4);
  });

  it('ignores fields of the wrong type', async () => {
    vi.stubGlobal(
      'fetch',
      serve({
        '/pets/a/pet.json': { id: 7, displayName: {}, spritesheetPath: 3, spriteVersionNumber: 1, frameCounts: COUNTS },
      }),
    );
    await expect(loadPet('/pets/a/pet.json')).resolves.toMatchObject({ id: 'a', name: 'a', rowCount: 9 });
  });

  it('reads a pet list and resolves folders next to it', async () => {
    vi.stubGlobal(
      'fetch',
      serve({ '/pets/index.json': { pets: [{ id: 'a', name: 'Ay', path: 'a/' }, { name: 'no id' }, { id: 'b' }] } }),
    );
    const list = await loadPetList('/pets/index.json');
    expect(list.map((p) => [p.id, new URL(p.src).pathname])).toEqual([
      ['a', '/pets/a/'],
      ['b', '/pets/b/'],
    ]);
  });

  it('reads the lines file a list entry names, and only for web addresses', async () => {
    vi.stubGlobal(
      'fetch',
      serve({
        '/pets/index.json': {
          pets: [
            { id: 'a', lines: 'a/lines.json' },
            { id: 'b', lines: 'javascript:alert(1)' },
            { id: 'c', lines: 'https://cdn.example/c.json' },
          ],
        },
      }),
    );
    const list = await loadPetList('/pets/index.json');
    expect(list.map((p) => p.lines && new URL(p.lines).pathname)).toEqual(['/pets/a/lines.json', undefined, '/c.json']);
  });

  it('reports a missing file with its address', async () => {
    vi.stubGlobal('fetch', serve({}));
    await expect(loadPet('/nope')).rejects.toThrow(/nope\/pet.json \(404\)/);
  });
});

describe('player', () => {
  it('places each row and escapes the sheet address', () => {
    const s = spriteStyle(makePet({ sheet: '/a") ;x:url("b' }), 'wave', 96);
    expect(s.backgroundPositionY).toBe('-312px');
    expect(s.backgroundSize).toBe('768px 1144px');
    expect(s.backgroundImage.slice(5, -2)).not.toContain('"');
  });

  it('gives every frame its own duration', () => {
    const { keyframes, duration } = frameKeyframes('idle', 6, 100);
    expect(duration).toBe(1100);
    expect(keyframes.map((k) => k.offset)).toEqual([0, 280 / 1100, 390 / 1100, 500 / 1100, 640 / 1100, 780 / 1100, 1]);
    expect(durationsFor('failed', 3)).toEqual([140, 140, 240]);
  });

  it('animates, loops, and reports the end of a jump', () => {
    const el = document.createElement('span');
    const calls: { iterations?: number }[] = [];
    const animation = { cancel: vi.fn(), onfinish: null as null | (() => void) };
    el.animate = ((_: unknown, o: { iterations?: number }) => (calls.push(o), animation)) as never;
    const onDone = vi.fn();
    const player = new PetPlayer(el, makePet(), { onDone });
    player.setState('jump');
    animation.onfinish!();
    expect(calls.map((c) => c.iterations)).toEqual([Infinity, 1]);
    expect(onDone).toHaveBeenCalledWith('jump');
    player.setStill(true);
    expect(calls).toHaveLength(2);
  });

  it('turns to look only while idle on a version 2 sheet', () => {
    const el = document.createElement('span');
    const player = new PetPlayer(el, makePet(), { width: 192 });
    player.look(9);
    expect(el.style.backgroundPositionX).toBe('-192px');
    expect(el.style.backgroundPositionY).toBe('-2080px');
    player.setState('wave');
    player.look(9);
    expect(el.style.backgroundPositionY).toBe('-624px');
    const v1 = document.createElement('span');
    new PetPlayer(v1, makePet({ rowCount: 9 }), { width: 192 }).look(3);
    expect(v1.style.backgroundPositionY).toBe('0px');
  });
});

describe('paths', () => {
  it('matches patterns and prefers the most specific lines', () => {
    expect(matchPath('/blog/*', '/blog/a/b')).toBe(true);
    expect(matchPath('/about', '/about/')).toBe(true);
    expect(matchPath('/a.b', '/aXb')).toBe(false);
    const lines = parseLines({ '*': ['any'], '/blog/*': ['post'], idle: ['idle'], bad: [1], also: 'x' });
    expect(linesFor(lines, '/blog/x')).toEqual(['post']);
    expect(linesFor(lines, '/zzz')).toEqual(['any']);
    expect(Object.keys(lines)).toEqual(['*', '/blog/*', 'idle']);
  });

  it('maps offsets to sixteen clockwise directions', () => {
    expect([
      lookDirection(0, -100, 10),
      lookDirection(100, 0, 10),
      lookDirection(0, 100, 10),
      lookDirection(-100, 0, 10),
      lookDirection(-5, -100, 10),
    ]).toEqual([0, 4, 8, 12, 0]);
    expect(lookDirection(1, 1, 10)).toBeNull();
  });
});

describe('settings', () => {
  it('keeps visitor choices above site defaults and drops invalid values', () => {
    expect(getSettings({ size: 'L' }).size).toBe('L');
    saveSettings({ size: 'S', x: Number.NaN, wander: 'yes' as never });
    expect(getSettings({ size: 'L' })).toMatchObject({ size: 'S', x: 0, wander: false });
    localStorage.setItem(SETTINGS_KEY, '{broken');
    expect(getSettings().size).toBe('M');
  });

  it('turns chat on by default and keeps only a true or false choice for it', () => {
    expect(getSettings().chat).toBe(true);
    saveSettings({ chat: false });
    expect(getSettings().chat).toBe(false);
    saveSettings({ chat: 'no' as never });
    expect(getSettings().chat).toBe(false);
  });

  it('shows chat docked by default and keeps only one of the two known views', () => {
    expect(getSettings().chatView).toBe('docked');
    saveSettings({ chatView: 'dialog' });
    expect(getSettings().chatView).toBe('dialog');
    saveSettings({ chatView: 'fullscreen' as never });
    expect(getSettings().chatView).toBe('dialog');
    expect(getSettings({ chatView: 'dialog' }).chatView).toBe('dialog');
  });

  it('still remembers choices when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const seen = vi.fn();
    const stop = onSettings(seen);
    saveSettings({ away: true });
    saveSettings({ size: 'L' });
    stop();
    expect(getSettings()).toMatchObject({ away: true, size: 'L' });
    expect(seen).toHaveBeenCalledTimes(2);
  });
});

describe('parseOwnLines', () => {
  it('keeps one trimmed line per row and drops blank rows', () => {
    expect(parseOwnLines('  Hello \n\n\t\nBye')).toEqual(['Hello', 'Bye']);
  });

  it('caps the number and the length of lines', () => {
    expect(parseOwnLines(Array.from({ length: 50 }, (_, i) => `line ${i}`).join('\n'))).toHaveLength(20);
    expect(parseOwnLines('x'.repeat(1000))[0]).toHaveLength(200);
  });
});

describe('chooseLine', () => {
  const lines = { '/': ['home'], '/blog/*': ['blog'], idle: ['idle'] };

  it('uses the lines of the page it is on', () => {
    expect(chooseLine(lines, '/', false)).toBe('home');
    expect(chooseLine(lines, '/blog/post', false)).toBe('blog');
  });

  it('picks at random from everything when the page matches nothing', () => {
    const seen = new Set(Array.from({ length: 200 }, () => chooseLine(lines, '/elsewhere', false)));
    expect(seen).toEqual(new Set(['home', 'blog', 'idle']));
  });

  it('never says the same line twice in a row, and copes with nothing to say', () => {
    const two = { '*': ['a', 'b'] };
    for (let i = 0; i < 50; i++) expect(chooseLine(two, '/', false, 'a')).toBe('b');
    expect(chooseLine({ '*': ['only'] }, '/', false, 'only')).toBe('only');
    expect(chooseLine({}, '/', false)).toBeUndefined();
  });
});

describe('mergeLines', () => {
  it('lets a later set replace a page and keeps the rest', () => {
    expect(mergeLines({ '/': ['a'], '*': ['x'] }, { '/': ['b'] })).toEqual({ '/': ['b'], '*': ['x'] });
  });
});

describe('own lines', () => {
  afterEach(() => localStorage.clear());

  it('keeps lines per pet and page and gives the site lines back when removed', () => {
    expect(setOwnLines('blip', '/blog/*', ['hi', 'there'])).toBe(true);
    expect(getOwnLines('blip')).toEqual({ '/blog/*': ['hi', 'there'] });
    expect(getOwnLines('other')).toEqual({});
    removeOwnLines('blip', '/blog/*');
    expect(getOwnLines('blip')).toEqual({});
    expect(localStorage.getItem(OWN_LINES_KEY)).toBe('{}');
  });

  it('stops at its limits instead of growing without bound', () => {
    for (let i = 0; i < 30; i++) expect(setOwnLines('blip', `/p${i}`, ['x'])).toBe(true);
    expect(setOwnLines('blip', '/one-more', ['x'])).toBe(false);
    expect(setOwnLines('blip', '/p0', ['changed'])).toBe(true);
    for (let i = 0; i < 49; i++) expect(setOwnLines(`pet${i}`, '*', ['x'])).toBe(true);
    expect(setOwnLines('one-pet-too-many', '*', ['x'])).toBe(false);
  });

  it('cleans what other scripts wrote to storage', () => {
    localStorage.setItem(
      OWN_LINES_KEY,
      JSON.stringify({
        blip: {
          '*': ['ok', 7, '', 'y'.repeat(1000)],
          '/x': 'not a list',
          ...Object.fromEntries(Array.from({ length: 80 }, (_, i) => [`/k${i}`, ['v']])),
        },
        __proto__: { '*': ['bad'] },
        ['p'.repeat(100)]: { '*': ['long id'] },
      }),
    );
    const mine = getOwnLines('blip');
    expect(mine['*']).toHaveLength(2);
    expect(mine['*'][1]).toHaveLength(200);
    expect(Object.keys(mine).length).toBeLessThanOrEqual(30);
    expect(getOwnLines('p'.repeat(100))).toEqual({});
    expect(({} as Record<string, unknown>).bad).toBeUndefined();
    localStorage.setItem(OWN_LINES_KEY, '{broken');
    expect(getOwnLines('blip')).toEqual({});
  });

  it('turns an invalid or missing page into any page', () => {
    expect(pageKeyFrom(' /blog/* ')).toEqual({ key: '/blog/*', valid: true });
    expect(pageKeyFrom('idle')).toEqual({ key: 'idle', valid: true });
    expect(pageKeyFrom('')).toEqual({ key: '*', valid: true });
    expect(pageKeyFrom('blog posts')).toEqual({ key: '*', valid: false });
    expect(pageKeyFrom(`/${'a'.repeat(300)}`)).toEqual({ key: '*', valid: false });
  });
});
