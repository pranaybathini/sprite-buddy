// @vitest-environment jsdom
import { forgetPages } from '../src/elements/pages';
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import { getOwnLines, setOwnLines } from '../src/core/own-lines';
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
  localStorage.clear();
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

  it("speaks the pet's own lines, and the visitor's edit of the same page instead", async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    try {
      const listed = { pets: [{ id: 'a', name: 'Ay', lines: 'a/lines.json' }] };
      vi.stubGlobal(
        'fetch',
        serve({ ...files, '/pets/index.json': listed, '/pets/a/lines.json': { '*': ['from the pet'] } }),
      );
      const el = mount('<sprite-buddy></sprite-buddy>');
      await vi.advanceTimersByTimeAsync(4000);
      expect($(el, '.bubble .text').textContent).toBe('from the pet');
      setOwnLines('a', '*', ['from the visitor']);
      await vi.advanceTimersByTimeAsync(4000);
      expect($(el, '.bubble .text').textContent).toBe('from the visitor');
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides and comes back', async () => {
    const el = await ready();
    $(el, '[data-key="settings"]').click();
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
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel')).toBeTruthy();
    $(el, '.panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    expect($(el, '.panel')).toBeNull();
  });

  it('renders untrusted names as text', async () => {
    const el = await ready('pet="b"');
    $(el, '[data-key="settings"]').click();
    expect($(el, '.panel .hero strong').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(shadow(el).querySelector('img, script')).toBeNull();
  });

  it('has no member named like an attribute, so frameworks set attributes', () => {
    for (const tag of ['sprite-buddy', 'buddy-lab']) {
      const el = document.createElement(tag);
      const attributes = ['pets', 'pet', 'size', 'wander', 'lines', 'labUrl', 'hideOn', 'inline', 'theme'];
      const labels = ['searchLabel', 'chatLabel', 'settingsLabel', 'labLabel'];
      for (const name of [...attributes, ...labels]) {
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
      $(el, '[data-key="settings"]').click();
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

describe('the dock buttons', () => {
  const KEYS = ['search', 'chat', 'settings', 'lab'];
  const ready = async (attrs = '', icons = '') => {
    const el = mount(`<sprite-buddy lab-url="/lab" chat-url="/api/chat" ${attrs}>${icons}</sprite-buddy>`);
    await vi.waitFor(() => expect($(el, '.dock')).toBeTruthy());
    return el;
  };
  const button = (el: Element, key: string) => $(el, `.dock [data-key="${key}"]`);
  /** What the tooltip shows and what a screen reader says. */
  const words = (el: Element, key: string) => [button(el, key).dataset.tip, button(el, key).ariaLabel];

  it('can each be styled as a part, together or alone', async () => {
    const el = await ready();
    for (const key of KEYS) expect(button(el, key).getAttribute('part')).toBe(`tool tool-${key}`);
    expect(shadow(el).querySelectorAll('[part~="tool"]')).toHaveLength(4);
  });

  it("show the site's own icon in place of the default one", async () => {
    const el = await ready('', '<svg slot="icon-chat"></svg>');
    const slot = (key: string) => button(el, key).querySelector('slot')!;
    for (const key of KEYS) {
      expect(slot(key).name).toBe(`icon-${key}`);
      expect(slot(key).querySelector('svg')).toBeTruthy();
    }
    expect(el.querySelector('svg')!.assignedSlot).toBe(slot('chat'));
    expect(words(el, 'chat')).toEqual(['Chat', 'Chat']);
  });

  it('keep their own words when the site sets none', async () => {
    const el = await ready('chat-label="" settings-label="   "');
    expect(words(el, 'search')).toEqual(['Search (Ctrl K)', 'Search (Ctrl K)']);
    expect(words(el, 'chat')).toEqual(['Chat', 'Chat']);
    expect(words(el, 'settings')).toEqual(['Settings', 'Settings']);
    expect(words(el, 'lab')).toEqual(['Pet Lab', 'Pet Lab, all settings']);
  });

  it("use the site's words, and search keeps its keyboard hint", async () => {
    const el = await ready('search-label="Find" chat-label=" Ask us " settings-label="Options" lab-label="Pets"');
    expect(words(el, 'search')).toEqual(['Find (Ctrl K)', 'Find (Ctrl K)']);
    expect(words(el, 'chat')).toEqual(['Ask us', 'Ask us']);
    expect(words(el, 'settings')).toEqual(['Options', 'Options']);
    expect(words(el, 'lab')).toEqual(['Pets', 'Pets']);
  });

  it('follow a label that changes, without closing what is open', async () => {
    const el = await ready();
    button(el, 'search').click();
    expect($(el, '[role="dialog"]')).toBeTruthy();
    el.setAttribute('chat-label', 'Ask us');
    expect(words(el, 'chat')).toEqual(['Ask us', 'Ask us']);
    expect($(el, '[role="dialog"]')).toBeTruthy();
    el.removeAttribute('chat-label');
    expect(words(el, 'chat')).toEqual(['Chat', 'Chat']);
    el.remove();
    el.setAttribute('lab-label', 'Pets');
    document.body.append(el);
    await vi.waitFor(() => expect(words(el, 'lab')).toEqual(['Pets', 'Pets']));
  });

  it('show hostile words as one short line of plain text', async () => {
    const el = await ready();
    el.setAttribute('chat-label', ' <img src=x>\n\tAsk\u0000\u001b\u0085 us ');
    expect(words(el, 'chat')).toEqual(['<img src=x> Ask us', '<img src=x> Ask us']);
    expect(shadow(el).querySelector('img')).toBeNull();
    // cut between whole characters, never through the middle of an emoji
    el.setAttribute('chat-label', '\u{1f43e}'.repeat(500));
    expect(words(el, 'chat')[0]).toBe('\u{1f43e}'.repeat(40));
    el.setAttribute('chat-label', '\u0007');
    expect(words(el, 'chat')).toEqual(['Chat', 'Chat']);
  });

  it('are not there when the buddy sits in the page, and nor are the icons', async () => {
    const el = mount('<sprite-buddy inline chat-label="Ask us"><svg slot="icon-chat"></svg></sprite-buddy>');
    await vi.waitFor(() => expect($(el, '.pet')).toBeTruthy());
    expect($(el, '.dock')).toBeNull();
    expect(el.querySelector('svg')!.assignedSlot).toBeNull();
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

  describe('speech lines', () => {
    const withLines = () => {
      const listed = {
        pets: [
          { id: 'a', name: 'Ay', lines: 'a/lines.json' },
          { id: 'b', name: 'Bee' },
        ],
      };
      vi.stubGlobal(
        'fetch',
        serve({
          ...files,
          '/pets/index.json': listed,
          '/pets/a/lines.json': { '/': ['hello from Ay'], idle: ['idle Ay'] },
        }),
      );
    };
    const submit = (el: Element) =>
      $(el, '[part="speech"] form').dispatchEvent(new Event('submit', { cancelable: true }));
    const S = '[part="speech"]';
    const type = (input: HTMLInputElement, value: string) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const option = (el: Element, text: string) =>
      [...shadow(el).querySelectorAll<HTMLElement>(`${S} [role="option"]`)].find((o) => o.textContent?.includes(text))!;
    const fields = (el: Element) => [...shadow(el).querySelectorAll<HTMLInputElement>(`${S} .line input`)];

    beforeEach(() => forgetPages());
    it("shows the pet's own pages and lets the visitor add, edit and remove lines", async () => {
      withLines();
      const el = mount('<buddy-lab pet="a"></buddy-lab>');
      await vi.waitFor(() => expect($(el, `${S} h2`).textContent).toBe('What Ay says'));
      option(el, 'Home').click();
      expect(fields(el).map((f) => f.value)).toEqual(['hello from Ay']);
      type(fields(el)[0], '  Welcome back ');
      $(el, `${S} .btn:not(.primary):not(:disabled)`).click();
      expect(fields(el)).toHaveLength(2);
      type(fields(el)[1], '<b>Hi</b>');
      submit(el);
      expect(getOwnLines('a')).toEqual({ '/': ['Welcome back', '<b>Hi</b>'] });
      expect($(el, `${S} .note`).textContent).toContain('Saved 2 lines');
      expect(option(el, 'Home').textContent).toContain('Edited');
      shadow(el).querySelectorAll<HTMLElement>(`${S} .iconbtn`)[0].click();
      expect(fields(el).map((f) => f.value)).toEqual(['<b>Hi</b>']);
      shadow(el).querySelectorAll<HTMLElement>(`${S} .iconbtn`)[0].click();
      expect(fields(el).map((f) => f.value)).toEqual(['']);
      $(el, `${S} .row.actions .btn:not(.primary)`).click();
      expect(getOwnLines('a')).toEqual({});
      expect(fields(el)[0].value).toBe('hello from Ay');
      expect(shadow(el).querySelector('b')).toBeNull();
    });

    it('searches the pages, adds a page that is not listed, and offers nothing for a non-path', async () => {
      withLines();
      forgetPages();
      const el = mount('<buddy-lab pet="b"></buddy-lab>');
      document.body.insertAdjacentHTML(
        'beforeend',
        '<a href="/pricing">Plans</a><a href="https://other.example/x">Away</a><a href="/files/a.pdf">Pdf</a>',
      );
      await vi.waitFor(() => expect($(el, `${S} h2`).textContent).toBe('What Bee says'));
      expect(option(el, 'Plans').textContent).toContain('/pricing');
      expect(option(el, 'Away')).toBeUndefined();
      expect(option(el, 'Pdf')).toBeUndefined();
      const search = $<HTMLInputElement>(el, `${S} input[type="search"]`);
      type(search, 'plan');
      expect(shadow(el).querySelectorAll(`${S} [role="option"]`)).toHaveLength(1);
      type(search, '/blog/*');
      option(el, 'Add /blog/*').click();
      type(fields(el)[0], 'a post');
      submit(el);
      expect(getOwnLines('b')).toEqual({ '/blog/*': ['a post'] });
      type(search, 'blog posts');
      expect(shadow(el).querySelectorAll(`${S} [role="option"]`)).toHaveLength(0);
      expect($(el, `${S} .empty-row`).textContent).toContain('No page matches');
    });
  });

  it("keeps each pet's lines apart", async () => {
    const el = mount('<buddy-lab></buddy-lab>');
    await vi.waitFor(() => expect($(el, '[part="speech"] h2').textContent).toBe('What Ay says'));
    setOwnLines('b', '*', ['only Bee']);
    expect(getOwnLines('a')).toEqual({});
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
