// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPet, loadPetList } from '../src/core/load';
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

  it('keeps the visitor lines short, even if storage was written by another script', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ lines: 'x'.repeat(100_000) }));
    expect(getSettings().lines).toHaveLength(4000);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ lines: ['not', 'text'] }));
    expect(getSettings().lines).toBe('');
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
