// @vitest-environment jsdom
/** How the two elements behave together on a page. */
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import type { SpriteBuddyElement } from '../src/element';
import { getSettings, resetSettings, saveSettings } from '../src/core/settings';
import { COUNTS, serve } from './helpers';

const pet = (id: string) => ({ id, displayName: id.toUpperCase(), spriteVersionNumber: 2, frameCounts: COUNTS });
const files = {
  '/pets/index.json': {
    pets: [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
      { id: 'broken', name: 'Broken' },
    ],
  },
  '/pets/a/pet.json': pet('a'),
  '/pets/b/pet.json': pet('b'),
  '/lines.json': { '*': ['hello'] },
  '/empty/index.json': { pets: [] },
};

const $ = <T extends Element = HTMLElement>(el: Element, selector: string) =>
  el.shadowRoot!.querySelector(selector) as T;
const all = (el: Element, selector: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
const mount = <T extends HTMLElement = SpriteBuddyElement>(html: string) => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as T;
};
const ready = async (attrs = '') => {
  const el = mount(`<sprite-buddy ${attrs}></sprite-buddy>`);
  await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
  return el;
};
const label = (el: Element) => $(el, '.pet')?.getAttribute('aria-label');

beforeEach(() => {
  vi.stubGlobal('fetch', serve(files));
  vi.stubGlobal('requestIdleCallback', (fn: () => void) => setTimeout(fn, 0));
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  document.body.innerHTML = '';
  resetSettings();
  history.replaceState(null, '', '/');
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the quick menu', () => {
  it('changes size, behaviour and position, and links to the lab', async () => {
    const el = await ready('lab-url="/lab" lines="/lines.json"');
    saveSettings({ x: -50, y: -50 });
    $(el, '[data-key="settings"]').click();
    await vi.waitFor(() => expect($(el, '[data-key="talk"]')).toBeTruthy());
    expect($(el, '.panel a.labrow').getAttribute('href')).toBe('/lab');
    expect($(el, '.dock a[data-key="lab"]').getAttribute('href')).toBe('/lab');
    $(el, '[data-key="size-S"]').click();
    await vi.waitFor(() => expect($(el, '[part="sprite"]').style.width).toBe('80px'));
    for (const key of ['wander', 'look', 'talk', 'corner']) $(el, `[data-key="${key}"]`).click();
    expect(getSettings()).toMatchObject({ wander: true, look: false, talk: false, x: 0, y: 0 });
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel')).toBeNull();
  });

  it('pages through more pets than fit, starting on the page of the chosen one', async () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    vi.stubGlobal(
      'fetch',
      serve({
        ...files,
        '/many/index.json': { pets: ids.map((id) => ({ id, name: id.toUpperCase() })) },
        ...Object.fromEntries(ids.map((id) => [`/many/${id}/pet.json`, pet(id)])),
      }),
    );
    const el = await ready('pets="/many/index.json" pet="g"');
    $(el, '[data-key="settings"]').click();
    expect(all(el, '.panel .tile .name').map((n) => n.textContent)).toEqual(['G', 'H']);
    expect($(el, '.panel .pager span').textContent).toBe('2 / 2');
    expect($<HTMLButtonElement>(el, '[data-key="pets-next"]').disabled).toBe(true);
    $(el, '[data-key="pets-prev"]').click();
    expect(all(el, '.panel .tile .name').map((n) => n.textContent)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect($(el, '.panel .pager span').textContent).toBe('1 / 2');
    expect($<HTMLButtonElement>(el, '[data-key="pets-prev"]').disabled).toBe(true);
  });

  it('shows no pager when every pet fits on one page', async () => {
    const el = await ready();
    $(el, '[data-key="settings"]').click();
    expect(all(el, '.panel .tile')).toHaveLength(3);
    expect($(el, '.panel .pager')).toBeNull();
  });

  it('switches pets, keeping the tiles and the focus', async () => {
    const el = await ready();
    const changed = vi.fn();
    el.addEventListener('buddy-change', changed);
    $(el, '[data-key="settings"]').click();
    const tiles = $(el, '.panel .tiles');
    const second = $(el, '[data-key="pet-b"]');
    second.focus();
    second.click();
    await vi.waitFor(() => expect(label(el)).toContain('B,'));
    expect($(el, '.panel .tiles')).toBe(tiles);
    expect(el.shadowRoot!.activeElement).toBe(second);
    expect(second.getAttribute('aria-pressed')).toBe('true');
    expect(changed).toHaveBeenCalled();
  });
});

describe('the companion', () => {
  it('keeps the current pet when the chosen one cannot load', async () => {
    const el = await ready();
    const failed = vi.fn();
    el.addEventListener('buddy-error', failed);
    saveSettings({ pet: 'broken' });
    await vi.waitFor(() => expect(failed).toHaveBeenCalled());
    expect(label(el)).toContain('A,');
  });

  it('re-reads attributes that change', async () => {
    const el = await ready();
    el.setAttribute('pet', 'b');
    await vi.waitFor(() => expect(label(el)).toContain('B,'));
    el.setAttribute('inline', '');
    await vi.waitFor(() => expect($(el, '.dock')).toBeNull());
    expect(label(el)).toBe('B');
    el.setAttribute('pets', '/empty/index.json');
    await vi.waitFor(() => expect($(el, '.pet')).toBeNull());
  });

  it('speaks when asked, loads new lines and dismisses with Escape', async () => {
    const el = await ready();
    el.say('<i>hi</i>');
    expect($(el, '.bubble').textContent).toBe('<i>hi</i>');
    $(el, '.buddy').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect($(el, '.bubble')).toBeNull();
    el.setAttribute('lines', '/nope.json');
    const failed = vi.fn();
    el.addEventListener('buddy-error', failed);
    el.setAttribute('lines', '/gone.json');
    await vi.waitFor(() => expect(failed).toHaveBeenCalled());
  });

  it('hides and shows on request, and ignores unknown animations', async () => {
    const el = await ready();
    expect(() => el.play('dance' as never)).not.toThrow();
    el.play('wave');
    el.play('idle');
    el.hide();
    expect($(el, '.back').textContent).toBe('Show A');
    el.show();
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
  });

  it('leaves and returns as a single page app changes address', async () => {
    const el = await ready('hide-on="/private*"');
    history.pushState(null, '', '/private/page');
    await vi.waitFor(() => expect($(el, '.pet')).toBeNull(), { timeout: 2000 });
    history.pushState(null, '', '/public');
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy(), { timeout: 2000 });
  });

  it('turns toward the cursor and settles again', async () => {
    const el = await ready();
    const sprite = $(el, '[part="sprite"]');
    vi.spyOn(sprite, 'getBoundingClientRect').mockReturnValue(new DOMRect(500, 500, 100, 110));
    const column = () => sprite.style.backgroundPositionX;
    const row = () => sprite.style.backgroundPositionY;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const look = () => window.dispatchEvent(new MouseEvent('pointermove', { clientX: 900, clientY: 540 }));
    look();
    // straight to the right is direction 4: the fifth cell of the first look row
    expect([column(), row()]).toEqual(['-416px', '-1017px']);
    vi.advanceTimersByTime(2500);
    expect(row()).not.toBe('-1017px');
    saveSettings({ look: false });
    look();
    expect(row()).not.toBe('-1017px');
  });
});

describe('<buddy-lab>', () => {
  const lab = async (attrs = '') => {
    const el = mount<HTMLElement>(`<buddy-lab ${attrs}></buddy-lab>`);
    await vi.waitFor(() => expect($(el, '.stage h2').textContent).not.toBe('Loading pets'));
    return el;
  };

  it('previews animations', async () => {
    const el = await lab();
    const jump = $(el, '[data-state="jump"]');
    jump.click();
    expect(jump.getAttribute('aria-pressed')).toBe('true');
    expect($(el, '[data-state="idle"]').getAttribute('aria-pressed')).toBe('false');
  });

  it('changes and resets every preference', async () => {
    const el = await lab();
    for (const key of ['away', 'size-L', 'look', 'talk']) $(el, `[data-key="${key}"]`).click();
    expect(getSettings()).toMatchObject({ away: true, size: 'L', look: false, talk: false });
    saveSettings({ x: -9 });
    $(el, '[data-key="corner"]').click();
    expect(getSettings().x).toBe(0);
    $(el, '[data-key="reset"]').click();
    expect(getSettings()).toMatchObject({ away: false, size: 'M', look: true, talk: true });
  });

  it('says when a pet cannot be loaded and recovers', async () => {
    const el = await lab();
    all(el, '.tile')[2].click();
    await vi.waitFor(() => expect($(el, '.stage p').textContent).toContain('could not be loaded'));
    all(el, '.tile')[1].click();
    await vi.waitFor(() => expect($(el, '.stage h2').textContent).toBe('B'));
  });

  it('explains an empty list and follows a changed attribute', async () => {
    const el = await lab('pets="/empty/index.json"');
    expect($(el, '.stage h2').textContent).toBe('No pets yet');
    el.setAttribute('pets', '/pets/index.json');
    await vi.waitFor(() => expect(all(el, '.tile')).toHaveLength(3));
    el.remove();
    document.body.append(el);
    await vi.waitFor(() => expect(all(el, '.tile')).toHaveLength(3));
  });
});
