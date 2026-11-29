// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import { getSettings, resetSettings, saveSettings } from '../src/core/settings';
import type { BuddyEventMap } from '../src/element';
import { COUNTS, serve } from './helpers';

const files = {
  '/pets/index.json': {
    pets: [
      { id: 'a', name: 'Ay' },
      { id: 'b', name: '<img src=x onerror=alert(1)>' },
    ],
  },
  '/pets/a/pet.json': { id: 'a', displayName: 'Ay', spriteVersionNumber: 2, frameCounts: COUNTS },
  '/pets/b/pet.json': {
    id: 'b',
    displayName: '<img src=x onerror=alert(1)>',
    description: '<script>1</script>',
    spriteVersionNumber: 2,
    frameCounts: COUNTS,
  },
};
const shadow = (el: Element) => el.shadowRoot!;
const $ = <T extends Element = HTMLElement>(el: Element, selector: string) => shadow(el).querySelector(selector) as T;
const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};

beforeEach(() => {
  vi.stubGlobal('fetch', serve(files));
  vi.stubGlobal('requestIdleCallback', (fn: () => void) => setTimeout(fn, 0));
});
afterEach(() => {
  document.body.innerHTML = '';
  resetSettings();
  vi.unstubAllGlobals();
});

describe('<sprite-buddy>', () => {
  const ready = async (attrs = '') => {
    const el = mount(`<sprite-buddy ${attrs}></sprite-buddy>`);
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
    return el;
  };

  it('shows the first pet and reports clicks', async () => {
    const el = await ready();
    const clicked = vi.fn();
    el.addEventListener('buddy-click', (e) => {
      clicked((e as BuddyEventMap['buddy-click']).detail.pet.id);
    });
    expect($(el, '.pet').getAttribute('aria-label')).toContain('Ay');
    $(el, '.pet').click();
    expect(clicked).toHaveBeenCalledWith('a');
  });

  it('follows the visitor choice over the site choice', async () => {
    const el = await ready('pet="b" size="L"');
    expect($(el, '[part="sprite"]').style.width).toBe('136px');
    saveSettings({ pet: 'a', size: 'S' });
    await vi.waitFor(() => expect($(el, '[part="sprite"]').style.width).toBe('80px'));
    expect($(el, '.pet').getAttribute('aria-label')).toContain('Ay');
  });

  it('hides and comes back', async () => {
    const el = await ready();
    $(el, '.tool').click();
    $(el, '[data-key="hide"]').click();
    expect(getSettings().away).toBe(true);
    expect($(el, '.pet')).toBeNull();
    $(el, '.back').click();
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
  });

  it('hides and returns with Alt+H, goes to the corner with Alt+C, and leaves typing alone', async () => {
    const el = await ready();
    const press = (code: string, target: EventTarget = window) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { code, altKey: true, bubbles: true, composed: true }));
    saveSettings({ x: -90, y: -30 });
    press('KeyC');
    expect(getSettings()).toMatchObject({ x: 0, y: 0 });
    press('KeyH');
    expect(getSettings().away).toBe(true);
    press('KeyH');
    expect(getSettings().away).toBe(false);
    const field = document.body.appendChild(document.createElement('input'));
    press('KeyH', field);
    expect(getSettings().away).toBe(false);
    expect(el.isConnected).toBe(true);
  });

  it('moves with the arrow keys and Escape closes the menu', async () => {
    const el = await ready();
    $(el, '.pet').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(getSettings()).toMatchObject({ x: 0, y: 0 });
    $(el, '.tool').click();
    expect($(el, '.panel')).toBeTruthy();
    $(el, '.panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    expect($(el, '.panel')).toBeNull();
  });

  it('renders untrusted names as text', async () => {
    const el = await ready('pet="b"');
    $(el, '.tool').click();
    expect($(el, '.panel h2').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(shadow(el).querySelector('img, script')).toBeNull();
  });

  it('has no member named like an attribute, so frameworks set attributes', () => {
    for (const tag of ['sprite-buddy', 'buddy-lab']) {
      const el = document.createElement(tag);
      for (const name of ['pets', 'pet', 'size', 'wander', 'lines', 'labUrl', 'hideOn', 'inline', 'theme']) {
        el.setAttribute(name, 'x');
        expect(name in el, `${tag}.${name}`).toBe(false);
      }
      document.body.append(el);
      for (const name of ['pet', 'lines', 'inline']) expect(name in el, `${tag}.${name} once connected`).toBe(false);
    }
  });

  it('keeps wandering after a click and stops every timer when removed', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    try {
      const el = mount('<sprite-buddy wander></sprite-buddy>');
      await vi.waitFor(async () => {
        await vi.advanceTimersByTimeAsync(10);
        expect($(el, '.pet')).toBeTruthy();
      });
      const planned = () => (el as unknown as { walker: { timer?: unknown } }).walker.timer;
      $(el, '.pet').click();
      expect(planned()).toBeDefined();
      $(el, '.tool').click();
      el.remove();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('stays away on pages it is told to', async () => {
    const el = mount('<sprite-buddy hide-on="/"></sprite-buddy>');
    await new Promise((r) => setTimeout(r, 50));
    expect($(el, '.pet')).toBeNull();
  });

  it('reports a broken pet list without throwing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = document.createElement('sprite-buddy');
    el.setAttribute('pets', '/missing/index.json');
    const error = vi.fn();
    el.addEventListener('buddy-error', error);
    document.body.append(el);
    await vi.waitFor(() => expect(error).toHaveBeenCalled());
  });

  it('cleans up when removed and works when added again', async () => {
    const el = await ready();
    el.remove();
    saveSettings({ size: 'L' });
    document.body.append(el);
    await vi.waitFor(() => expect($(el, '[part="sprite"]').style.width).toBe('136px'));
    expect(shadow(el).querySelectorAll('.buddy')).toHaveLength(1);
  });
});

describe('<buddy-lab>', () => {
  it('lists pets, picks one and changes settings', async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    await vi.waitFor(() => expect(shadow(el).querySelectorAll('.tile')).toHaveLength(2));
    await vi.waitFor(() => expect($(el, '.stage h2').textContent).toBe('Ay'));
    shadow(el).querySelectorAll<HTMLElement>('.tile')[1].click();
    await vi.waitFor(() => expect($(el, '.stage p').textContent).toBe('<script>1</script>'));
    expect(getSettings().pet).toBe('b');
    $(el, '[data-key="wander"]').click();
    expect(getSettings().wander).toBe(true);
    expect($(el, '[data-key="wander"]').getAttribute('aria-checked')).toBe('true');
    expect(shadow(el).querySelector('script')).toBeNull();
  });

  it('hides the buddy and sends it back to the corner from its quick actions', async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    saveSettings({ x: -80, y: -40 });
    $(el, '[data-key="corner"]').click();
    expect(getSettings()).toMatchObject({ x: 0, y: 0 });
    $(el, '[data-key="hide"]').click();
    expect(getSettings().away).toBe(true);
    expect($(el, '[data-key="hide"]').textContent).toContain('Show buddy');
    $(el, '[data-key="hide"]').click();
    expect(getSettings().away).toBe(false);
  });

  it('saves the visitor lines, trimmed, and goes back to the site lines', async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    const area = $<HTMLTextAreaElement>(el, 'textarea');
    area.value = '  Hello there \n\n<b>Hi</b>';
    $(el, '[part="speech"] form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(getSettings().lines).toBe('Hello there\n<b>Hi</b>');
    expect($(el, '[part="speech"] .note').textContent).toBe('Saved 2 lines.');
    expect($<HTMLButtonElement>(el, '[part="speech"] button[type="button"]').disabled).toBe(false);
    $(el, '[part="speech"] button[type="button"]').click();
    expect(getSettings().lines).toBe('');
    expect(area.value).toBe('');
    expect(shadow(el).querySelector('b')).toBeNull();
  });

  it('renames the suggestion when another sheet is chosen', async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    const input = $<HTMLInputElement>(el, 'input[type="file"]');
    const name = $<HTMLInputElement>(el, 'input[type="text"]');
    for (const pet of ['cat', 'dog']) {
      Object.defineProperty(input, 'files', {
        value: [new File([''], `${pet}-spritesheet.webp`, { type: 'image/webp' })],
        configurable: true,
      });
      input.dispatchEvent(new Event('change'));
      await vi.waitFor(() => expect(name.value).toBe(pet));
    }
  });

  it('refuses a pet.json without a spritesheet', async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    const input = $<HTMLInputElement>(el, 'input[type="file"]');
    Object.defineProperty(input, 'files', {
      value: [new File(['{}'], 'pet.json', { type: 'application/json' })],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect($(el, '.note').textContent).toContain('spritesheet'));
  });
});
