// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/element';
import type { SpriteBuddyElement } from '../src/element';
import { defineSetting, getSetting, setSetting } from '../src/core/extras';
import { recentSearches, rememberSearch } from '../src/core/recent';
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

describe('chat on the buddy', () => {
  const calls: { url: string; signal?: AbortSignal | null; body?: BodyInit | null }[] = [];
  const reply =
    (chunks: string[] = ['Hi there']) =>
    () =>
      Promise.resolve(
        new Response(
          new ReadableStream({
            start(controller) {
              for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
              controller.close();
            },
          }),
        ),
      );
  const stubChat = (answer: () => Promise<Response> = reply()) => {
    calls.length = 0;
    const pets = serve(files);
    vi.stubGlobal('fetch', (input: string, init?: RequestInit) => {
      if (!String(input).includes('/api/chat')) return pets(input);
      calls.push({ url: String(input), signal: init?.signal, body: init?.body });
      return answer();
    });
  };
  const tool = (el: Element) => $<HTMLButtonElement>(el, '.dock [data-key="chat"]');
  const type = (el: Element, text: string) => {
    const input = $<HTMLInputElement>(el, '.mage input');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    $(el, '.mage .send').click();
  };

  const openChat = async (el: HTMLElement) => {
    tool(el).click();
    await vi.waitFor(() => expect($(el, '.mage[part="chat"]')).toBeTruthy());
  };

  it('has no chat button without a chat address, and never sends anything', async () => {
    stubChat();
    const el = await buddy();
    expect(tool(el).hidden).toBe(true);
    expect(calls).toHaveLength(0);
  });

  it.each(['javascript:alert(1)', 'data:text/plain,hi', 'http://other.test/api/chat', '//evil.test/api/chat'])(
    'has no chat button for the address %s',
    async (address) => {
      stubChat();
      const el = await buddy(`chat-url="${address}"`);
      expect(tool(el).hidden).toBe(true);
    },
  );

  it('opens the chat from the dock, shows the reply, and closes on a second click', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    expect(tool(el).hidden).toBe(false);
    await openChat(el);
    type(el, 'hello');
    await vi.waitFor(() => expect(all(el, '.mage .sheet .msg:not(.me)').at(-1)!.textContent).toBe('Hi there'));
    expect(calls[0].url).toBe('http://localhost:3000/api/chat');
    tool(el).click();
    expect($(el, '.mage[part="chat"]')).toBeNull();
  });

  it('stops a reply that is still arriving when the buddy leaves the page', async () => {
    stubChat(() => new Promise(() => {}));
    const el = await buddy('chat-url="/api/chat"');
    await openChat(el);
    type(el, 'hello');
    await vi.waitFor(() => expect(calls).toHaveLength(1));
    el.remove();
    expect(calls[0].signal?.aborted).toBe(true);
  });

  it('opens one window when the button is pressed twice while the code loads', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    tool(el).click();
    tool(el).click();
    await vi.waitFor(() => expect($(el, '.mage[part="chat"]')).toBeTruthy());
    expect(all(el, '.mage[part="chat"]')).toHaveLength(1);
  });

  it('does not open after the buddy left the page or the chat was switched off while loading', async () => {
    stubChat();
    const gone = await buddy('chat-url="/api/chat"');
    tool(gone).click();
    gone.remove();
    const off = await buddy('chat-url="/api/chat"');
    tool(off).click();
    saveSettings({ chat: false });
    await new Promise((r) => setTimeout(r, 50));
    expect($(gone, '.mage[part="chat"]')).toBeNull();
    expect($(off, '.mage[part="chat"]')).toBeNull();
  });

  it('uses the greeting and suggestions the page wrote', async () => {
    stubChat();
    const el = await buddy(
      'chat-url="/api/chat" chat-greeting="Hey! What are you looking for?" chat-suggestions="Projects|Writing"',
    );
    await openChat(el);
    expect($(el, '.stack .words').textContent).toBe('Hey! What are you looking for?');
    expect(all(el, '.stack .chip').map((c) => c.textContent)).toEqual(['Projects', 'Writing']);
  });

  it('can be switched off by the visitor and by the site', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    saveSettings({ chat: false });
    await vi.waitFor(() => expect(tool(el).hidden).toBe(true));
    saveSettings({ chat: true });
    await vi.waitFor(() => expect(tool(el).hidden).toBe(false));
    const limited = await buddy('chat-url="/api/chat" features="search"');
    expect(tool(limited).hidden).toBe(true);
  });

  it('offers the switch in the settings menu only with a chat address', async () => {
    stubChat();
    openSettings(await buddy('chat-url="/api/chat"'));
    expect(document.querySelector('sprite-buddy')!.shadowRoot!.querySelector('.panel [data-key="chat"]')).toBeTruthy();
    document.body.innerHTML = '';
    const plain = await buddy();
    openSettings(plain);
    expect($(plain, '.panel [data-key="chat"]')).toBeNull();
  });

  it('rests next to the buddy by default and as a dialog when the site asks', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    await openChat(el);
    expect($(el, '.mage[part="chat"]').classList.contains('docked')).toBe(true);
    document.body.innerHTML = '';
    const dialog = await buddy('chat-url="/api/chat" chat-view="dialog"');
    await openChat(dialog);
    expect($(dialog, '.mage[part="chat"]').classList.contains('docked')).toBe(false);
  });

  it('lets the visitor change the view, keeps the conversation, and remembers the choice', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    await openChat(el);
    type(el, 'hello');
    await vi.waitFor(() => expect(all(el, '.mage .sheet .msg:not(.me)').at(-1)!.textContent).toBe('Hi there'));
    $(el, '.mage button.view').click();
    await vi.waitFor(() => expect($(el, '.mage[part="chat"]').classList.contains('docked')).toBe(false));
    expect(getSettings().chatView).toBe('dialog');
    expect(all(el, '.mage .sheet .msg').map((m) => m.textContent)).toEqual([
      "Hi, I'm A. What would you like to know?",
      'hello',
      'Hi there',
    ]);
    document.body.innerHTML = '';
    const again = await buddy('chat-url="/api/chat"');
    await openChat(again);
    expect($(again, '.mage[part="chat"]').classList.contains('docked')).toBe(false);
  });

  it('puts the visitor choice above the site default', async () => {
    stubChat();
    saveSettings({ chatView: 'docked' });
    const el = await buddy('chat-url="/api/chat" chat-view="dialog"');
    await openChat(el);
    expect($(el, '.mage[part="chat"]').classList.contains('docked')).toBe(true);
  });

  it('hides a speech bubble when the chat opens and keeps the buddy quiet while it is open', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    el.say('hello there');
    expect($(el, '.buddy .bubble')).toBeTruthy();
    await openChat(el);
    expect($(el, '.buddy .bubble')).toBeNull();
    el.say('still here?');
    expect($(el, '.buddy .bubble')).toBeNull();
    tool(el).click();
    el.say('back again');
    expect($(el, '.buddy .bubble')).toBeTruthy();
  });

  it('closes the menu and search when the chat opens', async () => {
    stubChat();
    const el = await buddy('chat-url="/api/chat"');
    openSettings(el);
    await openChat(el);
    expect($(el, '.panel')).toBeNull();
    openSettings(el);
    expect($(el, '.mage[part="chat"]')).toBeNull();
  });

  const searchBox = (el: Element) => $<HTMLInputElement>(el, '.mage[part="search"] input');
  const search = (el: Element, text: string) => {
    searchBox(el).value = text;
    searchBox(el).dispatchEvent(new Event('input'));
  };
  const openSearch = async (attrs: string) => {
    const el = await buddy(attrs);
    $(el, '.dock [data-key="search"]').click();
    return el;
  };

  it('offers a last row that names the buddy and the query, only with a chat', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    expect($(el, '.result.ask')).toBeNull();
    search(el, 'stilltab');
    expect($(el, '.result.ask').textContent).toBe('Ask A about stilltab');
    const plain = await openSearch('');
    search(plain, 'stilltab');
    expect($(plain, '.result.ask')).toBeNull();
  });

  it('sends nothing until the row is chosen, then opens the chat with the question', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    search(el, 'stilltab');
    expect(calls).toHaveLength(0);
    searchBox(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect($(el, '.result.ask').getAttribute('aria-selected')).toBe('true');
    searchBox(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => expect(calls).toHaveLength(1));
    expect(JSON.parse(calls[0].body as string)).toEqual({
      messages: [{ role: 'user', content: 'Tell me about stilltab' }],
    });
    expect($(el, '.mage[part="search"]')).toBeNull();
    expect($(el, '.mage[part="chat"]')).toBeTruthy();
    // what is said to the chat is never kept
    expect(recentSearches()).toEqual([]);
  });

  it.each([
    ['how do I install it', 'how do I install it'],
    ['does it work?', 'does it work?'],
    ['pricing', 'Tell me about pricing'],
    ['dark mode', 'Tell me about dark mode'],
  ])('carries "%s" to the chat as "%s"', async (typed, sent) => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    search(el, typed);
    $(el, '.result.ask').click();
    await vi.waitFor(() => expect(calls).toHaveLength(1));
    expect(JSON.parse(calls[0].body as string)).toEqual({ messages: [{ role: 'user', content: sent }] });
  });

  it('keeps the pet reviewing, not sorry, when nothing matches but it can be asked', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    const play = vi.spyOn(el, 'play');
    search(el, 'zzzz nothing matches this');
    expect(play).toHaveBeenLastCalledWith('review', expect.any(Number));
    expect(play).not.toHaveBeenCalledWith('failed', expect.any(Number));
  });

  it('closes the chat with Escape wherever the focus is, because the docked chat leaves the page usable', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    const press = (target: EventTarget, init: KeyboardEventInit = {}) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, ...init }));
    press(searchBox(el));
    $(el, '.dock [data-key="chat"]').click();
    await vi.waitFor(() => expect($(el, '.mage[part="chat"]')).toBeTruthy());
    // focus is on the page, not in the chat
    (document.activeElement as HTMLElement | null)?.blur();
    press(document.body, { isComposing: true });
    expect($(el, '.mage[part="chat"]')).toBeTruthy();
    press(document.body, { cancelable: true });
    expect($(el, '.mage[part="chat"]')).toBeNull();
    // a page that handled the key itself keeps the chat open
    $(el, '.dock [data-key="chat"]').click();
    await vi.waitFor(() => expect($(el, '.mage[part="chat"]')).toBeTruthy());
    document.body.addEventListener('keydown', (e) => e.preventDefault(), { once: true });
    press(document.body, { cancelable: true });
    expect($(el, '.mage[part="chat"]')).toBeTruthy();
  });

  it('closes the search with Escape even after the focus has moved off it', async () => {
    const el = await openSearch('');
    (document.activeElement as HTMLElement | null)?.blur();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    expect($(el, '.mage[part="search"]')).toBeNull();
  });

  it('leaves the Enter that ends a composed word to the keyboard', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    search(el, 'stilltab');
    const enter = { key: 'Enter', bubbles: true, isComposing: true };
    searchBox(el).dispatchEvent(new KeyboardEvent('keydown', enter));
    expect($(el, '.mage[part="search"]')).toBeTruthy();
  });

  it('stays open when only the place of the buddy changes', async () => {
    const el = await openSearch('');
    search(el, 'home');
    saveSettings({ x: -40, y: -20 });
    await new Promise((done) => setTimeout(done, 20));
    expect(searchBox(el)?.value).toBe('home');
  });

  it('is still there when no page matches, and is then the active row', async () => {
    stubChat();
    const el = await openSearch('chat-url="/api/chat"');
    search(el, 'zzzz nothing matches this');
    expect($(el, '.none')).toBeTruthy();
    expect($(el, '.result.ask').getAttribute('aria-selected')).toBe('true');
  });
});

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

  it('has no settings button for a chat the site did not list', async () => {
    const el = await buddy('chat-url="/api/chat" features=""');
    expect($(el, '.dock').hidden).toBe(true);
    expect($(el, '.dock [data-key="settings"]').hidden).toBe(true);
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

  it('forgets the recent searches along with the settings on reset', async () => {
    rememberSearch('pricing');
    saveSettings({ size: 'L' });
    $(await lab(), '[data-key="reset"]').click();
    expect(getSettings().size).toBe('M');
    expect(recentSearches()).toEqual([]);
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
