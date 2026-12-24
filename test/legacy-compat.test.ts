// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import type { SpriteBuddyElement } from '../src/element';
import { getSettings, resetSettings, SETTINGS_KEY } from '../src/core/settings';
import { COUNTS, serve } from './helpers';

const files = {
  '/pets/index.json': { pets: [{ id: 'a', name: 'A' }] },
  '/pets/a/pet.json': { id: 'a', displayName: 'A', spriteVersionNumber: 1, frameCounts: COUNTS.slice(0, 9) },
};
const $ = <T extends Element = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector(selector) as T;

const calls: string[] = [];
beforeEach(() => {
  calls.length = 0;
  const pets = serve(files);
  vi.stubGlobal('fetch', (input: string) => {
    calls.push(String(input));
    return pets(input);
  });
  vi.stubGlobal('requestIdleCallback', (fn: () => void) => setTimeout(fn, 0));
});
afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  resetSettings();
  vi.unstubAllGlobals();
});

const buddy = async (attrs = '') => {
  document.body.innerHTML = `<sprite-buddy pets="/pets/index.json" ${attrs}></sprite-buddy>`;
  const el = document.body.firstElementChild as SpriteBuddyElement;
  await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
  return el;
};

describe('a site that does not use chat', () => {
  it('shows the same dock as before and never contacts a chat address', async () => {
    const el = await buddy();
    const visible = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.dock > *')].filter((b) => !b.hidden);
    expect(visible.map((b) => b.dataset.key)).toEqual(['search', 'settings']);
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((url) => !new URL(url).pathname.startsWith('/pets/'))).toEqual([]);
  });

  it('shows the same settings menu, without a chat switch', async () => {
    const el = await buddy();
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel [data-key="chat"]')).toBeNull();
    expect($(el, '.panel [data-key="search"]')).toBeTruthy();
  });

  it('keeps a feature list written before chat existed working, and leaves chat out of it', async () => {
    const el = await buddy(
      'chat-url="/api/chat" features="search talk pets upload size wander look hide corner shortcuts"',
    );
    expect($(el, '.dock [data-key="chat"]').hidden).toBe(true);
    expect($(el, '.dock [data-key="search"]').hidden).toBe(false);
  });

  it('reads settings saved by an earlier version, and fills in the new ones', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ size: 'L', wander: true, talk: false, x: -40, y: -10 }));
    expect(getSettings()).toMatchObject({
      size: 'L',
      wander: true,
      talk: false,
      x: -40,
      y: -10,
      chat: true,
      chatView: 'docked',
    });
  });

  it('still plays a version 1 pet', async () => {
    const el = await buddy();
    expect($(el, '.pet')).toBeTruthy();
  });
});
