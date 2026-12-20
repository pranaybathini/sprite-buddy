// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import type { SpriteBuddyElement } from '../src/element';
import { defineSetting, getSetting, setSetting } from '../src/core/extras';
import { getSettings, resetSettings, saveSettings } from '../src/core/settings';
import { forgetPages } from '../src/elements/pages';
import { COUNTS, serve } from './helpers';

const files = {
  '/pets/index.json': {
    pets: [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ],
  },
  '/pets/a/pet.json': { id: 'a', displayName: 'A', spriteVersionNumber: 2, frameCounts: COUNTS },
  '/pets/b/pet.json': { id: 'b', displayName: 'B', spriteVersionNumber: 2, frameCounts: COUNTS },
  '/l.json': { '*': ['hello'] },
};
const $ = <T extends Element = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector(selector) as T;
const all = (el: Element, selector: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(selector)];

const removers: (() => void)[] = [];
beforeEach(() => {
  forgetPages();
  vi.stubGlobal('fetch', serve(files));
  vi.stubGlobal('requestIdleCallback', (fn: () => void) => setTimeout(fn, 0));
});
afterEach(() => {
  while (removers.length) removers.pop()!();
  document.body.innerHTML = '';
  localStorage.clear();
  resetSettings();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const buddy = async (attrs = '') => {
  document.body.innerHTML = `<sprite-buddy pets="/pets/index.json" lines="/l.json" ${attrs}></sprite-buddy>`;
  const el = document.body.firstElementChild as SpriteBuddyElement;
  await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
  return el;
};
const lab = async (attrs = '') => {
  document.body.innerHTML = `<buddy-lab pets="/pets/index.json" pet="a" ${attrs}></buddy-lab>`;
  const el = document.body.firstElementChild!;
  await vi.waitFor(() => expect($(el, '[data-key="reset"]')).toBeTruthy());
  return el;
};
const openSettings = (el: Element) => $(el, '[data-key="settings"]').click();
const key = (code: string, init: KeyboardEventInit = {}) =>
  window.dispatchEvent(new KeyboardEvent('keydown', { code, altKey: true, bubbles: true, ...init }));

describe('chat switch on the lab page', () => {
  it('is shown only when the lab is given a chat address', async () => {
    expect($(await lab(), '[data-key="chat"]')).toBeNull();
    expect($(await lab('chat-url="/api/chat"'), '[data-key="chat"]')).toBeTruthy();
    expect($(await lab('chat-url="javascript:alert(1)"'), '[data-key="chat"]')).toBeNull();
  });
});

describe('features on the buddy menu', () => {
  it('shows every control when `features` is left out', async () => {
    const el = await buddy();
    openSettings(el);
    for (const k of ['size-M', 'wander', 'look', 'talk', 'search', 'corner', 'hide'])
      expect($(el, `.panel [data-key="${k}"]`), k).toBeTruthy();
    expect($(el, '.panel .companions')).toBeTruthy();
  });

  it.each([
    ['size', 'size-M'],
    ['wander', 'wander'],
    ['look', 'look'],
    ['corner', 'corner'],
    ['hide', 'hide'],
  ])('leaves out the %s control when it is not listed', async (name, dataKey) => {
    const all_ = 'search talk pets upload size wander look corner hide shortcuts';
    const el = await buddy(`features="${all_.replace(name, '')}"`);
    openSettings(el);
    expect($(el, `.panel [data-key="${dataKey}"]`)).toBeNull();
    expect($(el, '.panel [data-key="talk"]')).toBeTruthy();
  });

  it('removes the pet picker from the menu when `pets` is not listed', async () => {
    const el = await buddy('features="size"');
    openSettings(el);
    expect($(el, '.panel .companions')).toBeNull();
    expect($(el, '.panel .hero')).toBeTruthy();
    expect($(el, '[data-key="settings"]').hidden).toBe(false);
  });

  it('hides the whole dock when there is nothing to offer', async () => {
    const el = await buddy('features=""');
    expect(all(el, '.dockbtn').every((b) => b.hidden)).toBe(true);
    expect($<HTMLElement>(el, '.dock').hidden).toBe(true);
  });

  it('keeps the settings button for a link to the lab even when no control is offered', async () => {
    const el = await buddy('features="" lab-url="/buddy-lab"');
    expect($(el, '[data-key="settings"]').hidden).toBe(false);
  });

  it('turns the shortcuts off with the control they belong to', async () => {
    const el = await buddy('features="size"');
    key('KeyH');
    expect(getSettings().away).toBe(false);
    saveSettings({ x: -40, y: -20 });
    key('KeyC');
    expect(getSettings().x).toBe(-40);
    expect($(el, '.pet')).toBeTruthy();
  });

  it('still hides and moves with the shortcuts when those are listed', async () => {
    await buddy('features="hide corner"');
    saveSettings({ x: -40, y: -20 });
    key('KeyC');
    expect(getSettings().x).toBe(0);
    key('KeyH');
    expect(getSettings().away).toBe(true);
  });

  it('ignores what a visitor saved for a control the site took away', async () => {
    saveSettings({ size: 'L', pet: 'b', away: true });
    const el = await buddy('features="" size="S"');
    expect(el.shadowRoot!.querySelector('.back')).toBeNull();
    expect($(el, '[part="sprite"]').style.width).toBe('80px');
  });

  it('shows the site pet, not the one the visitor picked, when `pets` is not listed', async () => {
    saveSettings({ pet: 'b' });
    const el = await buddy('features="size"');
    expect($(el, '.pet').getAttribute('aria-label')).toContain('A');
  });
});

describe('features in the lab', () => {
  it('shows every section when `features` is left out', async () => {
    const el = await lab();
    for (const part of ['picker', 'upload', 'settings', 'shortcuts'])
      expect($<HTMLElement>(el, `[part="${part}"]`).hidden, part).toBe(false);
  });

  it('hides the picker and the upload with `pets`', async () => {
    const el = await lab('features="size"');
    expect($<HTMLElement>(el, '[part="picker"]').hidden).toBe(true);
    expect($<HTMLElement>(el, '[part="upload"]').hidden).toBe(true);
  });

  it('hides only the upload with `upload` left out', async () => {
    const el = await lab('features="pets"');
    expect($<HTMLElement>(el, '[part="picker"]').hidden).toBe(false);
    expect($<HTMLElement>(el, '[part="upload"]').hidden).toBe(true);
  });

  it.each([
    ['size', 'size-M'],
    ['wander', 'wander'],
    ['look', 'look'],
    ['corner', 'corner'],
    ['hide', 'hide'],
    ['hide', 'away'],
  ])('leaves out the %s control (%s)', async (name, dataKey) => {
    const el = await lab(
      `features="${'search talk pets upload size wander look corner hide shortcuts'.replace(name, '')}"`,
    );
    expect($(el, `[part="settings"] [data-key="${dataKey}"]`)).toBeNull();
  });

  it('hides the shortcuts list, or just the rows of what is off', async () => {
    const off = await lab('features="size"');
    expect($<HTMLElement>(off, '[part="shortcuts"]').hidden).toBe(true);
    const some = await lab('features="shortcuts hide"');
    const rows = all(some, '[part="shortcuts"] [data-feature]');
    expect(rows.length).toBeGreaterThan(0);
    const visible = rows.filter((r) => !r.hidden).map((r) => r.dataset.feature);
    expect(new Set(visible)).toEqual(new Set(['hide']));
  });
});

describe('settings a site adds', () => {
  const add = (...args: Parameters<typeof defineSetting>) => removers.push(defineSetting(...args));
  const voice = {
    id: 'voice',
    label: 'Voice',
    type: 'choice',
    choices: [
      { value: 'soft', label: 'Soft' },
      { value: 'loud', label: 'Loud' },
    ],
  } as const;

  it('appears in the buddy menu and changes the value', async () => {
    add({ id: 'confetti', label: 'Confetti', type: 'toggle', icon: 'settings' });
    add(voice);
    const el = await buddy();
    openSettings(el);
    expect($(el, '.panel [data-key="x-confetti"]').textContent).toContain('Confetti');
    expect($(el, '.panel [data-key="x-confetti"] svg')).toBeTruthy();
    $(el, '.panel [data-key="x-confetti"]').click();
    expect(getSetting('confetti')).toBe(true);
    await vi.waitFor(() => expect($(el, '.panel [data-key="x-confetti"]').getAttribute('aria-checked')).toBe('true'));
    $(el, '.panel [data-key="x-voice-loud"]').click();
    expect(getSetting('voice')).toBe('loud');
    await vi.waitFor(() => expect($(el, '.panel [data-key="x-voice-loud"]').getAttribute('aria-pressed')).toBe('true'));
  });

  it('appears in the lab, and is gone when the site removes it', async () => {
    const remove = defineSetting(voice);
    const el = await lab();
    await vi.waitFor(() => expect($(el, '[part="settings"] [data-key="x-voice-soft"]')).toBeTruthy());
    setSetting('voice', 'loud');
    await vi.waitFor(() =>
      expect($(el, '[part="settings"] [data-key="x-voice-loud"]').getAttribute('aria-pressed')).toBe('true'),
    );
    remove();
    await vi.waitFor(() => expect($(el, '[part="settings"] [data-key="x-voice-soft"]')).toBeNull());
  });

  it('shows a setting defined after the buddy was already on the page', async () => {
    const el = await buddy();
    removers.push(defineSetting({ id: 'late', label: 'Added later', type: 'toggle' }));
    openSettings(el);
    expect($(el, '.panel [data-key="x-late"]')).toBeTruthy();
  });

  it('ignores an icon name the buddy does not have', async () => {
    add({ id: 'plain', label: 'Plain', type: 'toggle', icon: 'nope' });
    const el = await buddy();
    openSettings(el);
    expect($(el, '.panel [data-key="x-plain"]')).toBeTruthy();
    expect($(el, '.panel [data-key="x-plain"] svg')).toBeNull();
  });

  it('puts the label in as text, never as markup', async () => {
    add({ id: 'xss', label: '<img src=x onerror=alert(1)>', type: 'toggle' });
    const el = await buddy();
    openSettings(el);
    expect($(el, '.panel [data-key="x-xss"] img')).toBeNull();
    expect($(el, '.panel [data-key="x-xss"]').textContent).toContain('<img');
  });

  it('keeps the settings button when only added settings exist', async () => {
    add({ id: 'only', label: 'Only', type: 'toggle' });
    const el = await buddy('features=""');
    expect($(el, '[data-key="settings"]').hidden).toBe(false);
  });

  it('is reset with the other settings', async () => {
    add(voice);
    setSetting('voice', 'loud');
    const el = await lab();
    $(el, '[data-key="reset"]').click();
    expect(getSetting('voice')).toBe('soft');
  });
});
