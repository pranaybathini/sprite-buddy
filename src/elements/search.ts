import type { SearchEntry } from '../core/own-search';
import { recentSearches, rememberSearch } from '../core/recent';
import { keepTabInside } from './controls';
import { h, icon } from './dom';
import type { SitePage } from './pages';
import { MARGIN, restBeside } from './rest';

// how far the panel tucks behind the pet's head, and its gap when it opens below the pet
const PEEK = 26;
const GAP = 8;
/** The height of the panel around its list, and the least room for a list worth reading. */
const AROUND = 82;
const LEAST_LIST = 120;
/** What a long list leaves free on its side of the pet: its own frame and some of the page. */
const SPARE = 120;

/**
 * The pages found on the site, then the site's own index, then the visitor's entries. A later layer
 * replaces the same path from an earlier one, so an entry for a path renames that page.
 */
export function mergeEntries(found: SitePage[], ...layers: SearchEntry[][]): SearchEntry[] {
  const byPath = new Map<string, SearchEntry>();
  for (const page of found) byPath.set(page.path, { path: page.path, title: page.label, hint: page.path });
  for (const entry of layers.flat()) byPath.set(entry.path, { ...entry, hint: entry.hint || entry.path });
  return [...byPath.values()];
}

/** Titles that start with the words typed come first, then titles that contain them, then paths and hints. */
export function rankEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  const score = (e: SearchEntry) => {
    const title = e.title.toLowerCase();
    if (title.startsWith(needle)) return 0;
    if (title.includes(needle)) return 1;
    return `${e.path} ${e.hint}`.toLowerCase().includes(needle) ? 2 : 3;
  };
  return entries
    .map((entry, i) => ({ entry, i, s: score(entry) }))
    .filter((r) => r.s < 3)
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .map((r) => r.entry);
}

export interface AskOptions {
  /** The pet's name, for the label on the last row. */
  name: string;
  /** Called with what was typed when the visitor picks the row. Nothing is sent before that. */
  run: (query: string) => void;
}

export interface PaletteOptions {
  /** Called with a path on this site when a result is chosen. */
  go: (path: string) => void;
  close: () => void;
  /** Adds a last row that carries the query on to the chat. */
  ask?: AskOptions;
  /** Called as the visitor types, so the pet can react. `true` when something matches. */
  onResults?: (found: boolean, typed: boolean) => void;
}

type Choice = { kind: 'page'; entry: SearchEntry } | { kind: 'recent'; text: string } | { kind: 'ask'; query: string };

/** What the pet is asked for words typed in the search: a sentence as written, a topic as "Tell me about". */
export function questionFor(query: string): string {
  const text = query.trim();
  const sentence = text.endsWith('?') || text.split(/\s+/).length >= 3;
  return sentence ? text : `Tell me about ${text}`;
}

/** How many pages are offered before anything is typed. */
const SUGGESTED = 5;

/** `text` with the first place `query` appears marked, compared without regard to case. */
function marked(text: string, query: string): (Node | string)[] {
  const needle = query.trim().toLowerCase();
  const lower = text.toLowerCase();
  const at = needle && lower.length === text.length ? lower.indexOf(needle) : -1;
  if (at < 0) return [text];
  return [text.slice(0, at), h('mark', {}, text.slice(at, at + needle.length)), text.slice(at + needle.length)];
}

/** A secondary line is shown only when it says more than the address already does. */
const detail = (entry: SearchEntry) =>
  entry.hint && entry.hint !== entry.path && !entry.hint.startsWith('/') ? entry.hint : '';

/**
 * The page search: a box over a short list of pages that opens from the buddy's dock or with Ctrl or Cmd and K.
 * Everything shown is text, and a result can only lead to a path on this site.
 */
export function searchPalette({ go, close, ask, onResults }: PaletteOptions) {
  let entries: SearchEntry[] = [];
  let choices: Choice[] = [];
  let active = 0;

  const input = h('input', {
    type: 'text',
    role: 'combobox',
    'aria-expanded': 'true',
    'aria-controls': 'sb-results',
    'aria-label': 'Search pages',
    placeholder: ask ? `Search pages or ask ${ask.name}…` : 'Search pages…',
    autocomplete: 'off',
    spellcheck: 'false',
    maxlength: 100,
    oninput: () => {
      active = 0;
      render();
      onResults?.(
        choices.some((c) => c.kind === 'page'),
        !!input.value.trim(),
      );
    },
  });
  const list = h('ul', { id: 'sb-results', role: 'listbox', 'aria-label': 'Results' });

  /** The words typed, when there is a chat to carry them to. */
  const asking = () => (ask ? input.value.trim().slice(0, 100) : '');

  function choose(choice?: Choice) {
    if (!choice) return;
    if (choice.kind === 'recent') {
      input.value = choice.text;
      active = 0;
      render();
      input.focus();
      return;
    }
    if (choice.kind === 'ask') {
      close();
      return ask?.run(choice.query);
    }
    if (!/^\/\S*$/.test(choice.entry.path)) return;
    rememberSearch(input.value);
    close();
    go(choice.entry.path);
  }

  /** Marks a row as the active one without drawing the list again. */
  function highlight(i: number) {
    if (active === i) return;
    active = i;
    for (const li of list.querySelectorAll('[role="option"]')) {
      const on = li.id === `sb-option-${i}`;
      li.setAttribute('aria-selected', String(on));
      li.querySelector('.go')?.toggleAttribute('hidden', !on);
    }
    input.setAttribute('aria-activedescendant', `sb-option-${i}`);
  }

  function move(by: number) {
    if (!choices.length) return;
    highlight((active + by + choices.length) % choices.length);
    list.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }

  function row(choice: Choice, i: number) {
    const query = input.value;
    const [glyph, title, note]: [Parameters<typeof icon>[0], (Node | string)[], string] =
      choice.kind === 'recent'
        ? ['clock', [choice.text], '']
        : choice.kind === 'ask'
          ? ['messageCircle', [`Ask ${ask?.name} about `, h('b', {}, choice.query)], '']
          : [choice.entry.path === '/' ? 'house' : 'fileText', marked(choice.entry.title, query), detail(choice.entry)];
    return h(
      'li',
      {
        id: `sb-option-${i}`,
        role: 'option',
        class: `result ${choice.kind}`,
        'aria-selected': String(i === active),
        onpointermove: () => highlight(i),
        onclick: () => choose(choice),
      },
      h('span', { class: 'glyph' }, icon(glyph, 14)),
      h('span', { class: 'text' }, h('strong', {}, ...title), note ? h('small', {}, note) : null),
      h('span', { class: 'go', hidden: i !== active }, icon('cornerDownLeft', 13)),
    );
  }

  const heading = (text: string) => h('li', { class: 'group', role: 'presentation' }, text);

  function render() {
    const query = input.value.trim();
    const recent = query ? [] : recentSearches();
    // a page that is already offered as a recent search is not offered a second time
    const seen = new Set(recent.map((text) => text.toLowerCase()));
    const pages = query
      ? rankEntries(entries, query).slice(0, 50)
      : entries.filter((entry) => !seen.has(entry.title.toLowerCase())).slice(0, SUGGESTED);
    choices = [
      ...recent.map((text): Choice => ({ kind: 'recent', text })),
      ...pages.map((entry): Choice => ({ kind: 'page', entry })),
      ...(asking() ? [{ kind: 'ask', query: asking() } as Choice] : []),
    ];
    active = Math.min(active, Math.max(0, choices.length - 1));
    const out: Node[] = [];
    let index = 0;
    const group = (label: string, kind: Choice['kind']) => {
      const items = choices.filter((c) => c.kind === kind);
      if (!items.length) return;
      if (label) out.push(heading(label));
      for (const choice of items) out.push(row(choice, index++));
    };
    group(recent.length ? 'Recent' : '', 'recent');
    group(query || !pages.length ? '' : 'Suggested', 'page');
    if (!pages.length)
      out.push(
        h(
          'li',
          { class: 'none', role: 'presentation' },
          query ? `Nothing matches “${query}”.` : 'No pages found on this site yet.',
        ),
      );
    group('', 'ask');
    list.replaceChildren(...out);
    if (choices.length) input.setAttribute('aria-activedescendant', `sb-option-${active}`);
    else input.removeAttribute('aria-activedescendant');
  }

  const sheet = h(
    'div',
    { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search pages' },
    h('div', { class: 'bar' }, icon('search'), input, h('kbd', {}, 'Esc')),
    list,
    h(
      'div',
      { class: 'hints' },
      h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' move'),
      h('span', {}, h('kbd', {}, '↵'), ' open'),
    ),
  );

  const element = h(
    'div',
    {
      class: 'mage floating',
      part: 'search',
      onkeydown: (e: KeyboardEvent) => {
        // the Enter that ends a composed word belongs to the keyboard
        if (e.isComposing) return;
        if (e.key === 'ArrowDown') move(1);
        else if (e.key === 'ArrowUp') move(-1);
        else if (e.key === 'Enter') choose(choices[active]);
        else if (e.key === 'Escape') close();
        else if (e.key === 'Tab') keepTabInside(sheet, e);
        else return;
        e.preventDefault();
        e.stopPropagation();
      },
    },
    h('button', { class: 'backdrop', type: 'button', tabindex: '-1', 'aria-label': 'Close search', onclick: close }),
    sheet,
  );
  render();

  return {
    element,
    setEntries(next: SearchEntry[]) {
      entries = next;
      render();
    },
    focus: () => input.focus(),
    /**
     * Rests the panel above the pet, tucked behind its head, or below it when the pet is near the top. A window
     * too short for either has it at the top, in front of the pet, so the results are always in view.
     */
    place(anchor: DOMRect) {
      const least = MARGIN + AROUND + LEAST_LIST;
      const { height, right, up, wide, side } = restBeside(anchor, {
        widest: 372,
        narrowest: 200,
        above: least - PEEK,
      });
      const room = up ? anchor.top + PEEK : height - anchor.bottom - GAP;
      const short = room < least;
      const edge = short
        ? { top: `${MARGIN}px` }
        : up
          ? { bottom: `${height - anchor.top - PEEK}px` }
          : { top: `${anchor.bottom + GAP}px` };
      Object.assign(sheet.style, { left: '', right: '', top: '', bottom: '', ...side, ...edge, width: `${wide}px` });
      const tall = short
        ? height - MARGIN * 2 - AROUND
        : Math.max(LEAST_LIST, (up ? anchor.top : height - anchor.bottom) - SPARE);
      list.style.maxHeight = `${Math.min(320, tall)}px`;
      element.classList.toggle('front', short);
      sheet.classList.toggle('up', up);
      sheet.classList.toggle('left', !right);
    },
  };
}
