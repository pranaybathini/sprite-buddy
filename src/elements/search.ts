import type { SearchEntry } from '../core/own-search';
import { h, icon } from './dom';
import type { SitePage } from './pages';
import { restBeside } from './rest';
import { MOD_LABEL } from './shortcuts';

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
}

/**
 * The page search: a box over a list of pages that opens from the buddy's dock or with Ctrl or Cmd and K.
 * Everything shown is text, and a result can only lead to a path on this site.
 */
export function searchPalette({ go, close, ask }: PaletteOptions) {
  let entries: SearchEntry[] = [];
  let shown: SearchEntry[] = [];
  let active = 0;

  const input = h('input', {
    type: 'text',
    role: 'combobox',
    'aria-expanded': 'true',
    'aria-controls': 'sb-results',
    'aria-label': 'Search pages',
    placeholder: 'Search pages…',
    autocomplete: 'off',
    spellcheck: 'false',
    maxlength: 100,
    oninput: () => {
      active = 0;
      render();
    },
  });
  const list = h('ul', { id: 'sb-results', role: 'listbox', 'aria-label': 'Pages' });

  /** The words typed, when there is a chat to carry them to. */
  const asking = () => (ask ? input.value.trim().slice(0, 100) : '');
  const rows = () => shown.length + (asking() ? 1 : 0);

  const choose = (entry?: SearchEntry) => {
    if (active === shown.length && asking()) {
      const query = asking();
      close();
      return ask?.run(query);
    }
    if (!entry || !/^\/\S*$/.test(entry.path)) return;
    close();
    go(entry.path);
  };

  /** Marks a row as the active one without drawing the list again. */
  function highlight(i: number) {
    if (active === i) return;
    active = i;
    for (const [j, li] of [...list.children].entries()) li.setAttribute('aria-selected', String(j === i));
    input.setAttribute('aria-activedescendant', `sb-option-${i}`);
  }

  function move(by: number) {
    if (!rows()) return;
    active = (active + by + rows()) % rows();
    render();
    list.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }

  function render() {
    shown = rankEntries(entries, input.value).slice(0, 50);
    active = Math.min(active, Math.max(0, rows() - 1));
    list.replaceChildren(
      ...(shown.length
        ? shown.map((entry, i) =>
            h(
              'li',
              {
                id: `sb-option-${i}`,
                role: 'option',
                class: 'result',
                'aria-selected': String(i === active),
                onpointermove: () => highlight(i),
                onclick: () => choose(entry),
              },
              icon(entry.path === '/' ? 'house' : 'fileText'),
              h('span', { class: 'text' }, h('strong', {}, entry.title), h('small', {}, entry.hint)),
              i === active ? icon('cornerDownLeft', 14) : null,
            ),
          )
        : [h('li', { class: 'none' }, entries.length ? 'No page matches that.' : 'No pages found on this site yet.')]),
      ...(asking()
        ? [
            h(
              'li',
              {
                id: `sb-option-${shown.length}`,
                role: 'option',
                class: 'result ask',
                'aria-selected': String(active === shown.length),
                onpointermove: () => highlight(shown.length),
                onclick: () => choose(),
              },
              icon('messageCircle'),
              h('span', { class: 'text' }, h('strong', {}, `Ask ${ask?.name} about ${asking()}`)),
              active === shown.length ? icon('cornerDownLeft', 14) : null,
            ),
          ]
        : []),
    );
    if (rows()) input.setAttribute('aria-activedescendant', `sb-option-${active}`);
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
      h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' to move'),
      h('span', {}, h('kbd', {}, '↵'), ' to open'),
      h('span', { class: 'grow' }, `${MOD_LABEL}K to toggle`),
    ),
  );

  const element = h(
    'div',
    {
      class: 'mage floating',
      part: 'search',
      onkeydown: (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown') move(1);
        else if (e.key === 'ArrowUp') move(-1);
        else if (e.key === 'Enter') choose(shown[active]);
        else if (e.key === 'Escape') close();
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
    /** Rests the panel above the buddy, with the box nearest it, or below when the buddy is near the top. */
    place(anchor: DOMRect) {
      const { height, right, up, wide, side } = restBeside(anchor, 380);
      Object.assign(sheet.style, { left: '', right: '', top: '', bottom: '', ...side, width: `${wide}px` });
      Object.assign(sheet.style, up ? { bottom: `${height - anchor.top + 8}px` } : { top: `${anchor.bottom + 8}px` });
      list.style.maxHeight = `${Math.max(120, Math.min(360, (up ? anchor.top : height - anchor.bottom) - 120))}px`;
      sheet.classList.toggle('up', up);
      sheet.classList.toggle('left', !right);
    },
  };
}
