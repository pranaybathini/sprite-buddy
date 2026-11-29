import { getOwnLines, pageKeyFrom, removeOwnLines, setOwnLines } from '../core/own-lines';
import { keyFor, MAX_LINES_PER_KEY, parseOwnLines, type Lines } from '../core/paths';
import { h, icon } from './dom';
import type { IconName } from './icons';
import type { SitePage } from './pages';

interface Row {
  key: string;
  label: string;
  hint: string;
  symbol: IconName;
  count: number;
  edited: boolean;
  /** A page typed into the search that is not listed yet. */
  isNew?: boolean;
}

const SPECIAL: Record<string, Pick<Row, 'label' | 'hint' | 'symbol'>> = {
  '*': { label: 'Any page', hint: 'A random line when nothing else matches', symbol: 'shuffle' },
  idle: { label: 'While you stay', hint: 'Now and then, as you read', symbol: 'clock' },
};

const plural = (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`;

/**
 * "What your buddy says": a searchable list of the site's pages and, beside it, the lines of the page
 * that is open, one row each. The lines are the visitor's own for the pet on show. A page they write
 * replaces the site's lines for that page, and "Use the site's lines" gives them back.
 */
export function speechSection() {
  let petId = '';
  let shipped: Lines = {};
  let pages: SitePage[] = [];
  let key = '*';
  /** A page typed into the search that has no lines saved yet. */
  let draft: string | null = null;
  let values: string[] = [''];
  let dirty = false;
  let query = '';

  const title = h('h2', {}, 'What your buddy says');
  const search = h('input', {
    type: 'search',
    placeholder: 'Search pages, or type a path like /blog/*',
    'aria-label': 'Search pages',
    autocomplete: 'off',
    spellcheck: 'false',
    maxlength: 200,
    oninput: () => {
      query = search.value;
      renderPages();
    },
    onkeydown: (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') focusOption(0, e);
      else if (e.key === 'Enter') {
        e.preventDefault();
        const first = visible()[0];
        if (first) choose(first.key, first.isNew);
      } else if (e.key === 'Escape' && search.value) {
        e.stopPropagation();
        search.value = query = '';
        renderPages();
      }
    },
  });
  const list = h('ul', { class: 'pagelist', role: 'listbox', 'aria-label': 'Pages' });

  const heading = h('h3', {});
  const where = h('small', {});
  const mark = h('span', { class: 'mark', 'aria-hidden': 'true' });
  const lineList = h('ul', { class: 'lines' });
  const count = h('span', { class: 'count' });
  const add = h('button', { class: 'btn', type: 'button', onclick: () => addLine() }, icon('plus', 15), 'Add line');
  const note = h('div', { class: 'note', 'aria-live': 'polite' });
  const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save lines');
  const reset = h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: () => {
        removeOwnLines(petId, key);
        note.textContent = "Back to the site's lines for this page.";
        fill();
        renderAll();
      },
    },
    icon('undo2', 15),
    "Use the site's lines",
  );

  /** What would be said on a page: the visitor's lines, else the site's. */
  const effective = (k: string) => getOwnLines(petId)[k] ?? shipped[k] ?? [];

  function rows(): Row[] {
    const own = getOwnLines(petId);
    const merged = { ...shipped, ...own };
    const keys = new Set<string>(['*', 'idle', ...Object.keys(shipped), ...Object.keys(own)]);
    for (const page of pages) keys.add(page.path);
    if (draft) keys.add(draft);
    const named = (k: string): Row => {
      const page = pages.find((p) => p.path === k);
      const lines = (own[k] ?? shipped[k] ?? []).length;
      const other = lines || k.includes('*') ? undefined : keyFor(merged, k);
      const label = SPECIAL[k]?.label ?? page?.label ?? (k === '/' ? 'Home' : k.includes('*') ? 'Pages matching' : k);
      return {
        key: k,
        label,
        hint: SPECIAL[k]?.hint ?? (other && other !== k ? `${k} · uses ${other}` : k === label ? '' : k),
        symbol: SPECIAL[k]?.symbol ?? (k === '/' ? 'house' : k.includes('*') ? 'layoutDashboard' : 'fileText'),
        count: lines,
        edited: k in own,
      };
    };
    const rank = (r: Row) => (r.key === '*' ? 0 : r.key === 'idle' ? 1 : r.count || r.edited ? 2 : 3);
    return [...keys].map(named).sort((a, b) => rank(a) - rank(b) || a.key.localeCompare(b.key));
  }

  /** The rows that match the search, plus an "add" row for a path that is not listed yet. */
  function visible(): Row[] {
    const needle = query.trim().toLowerCase();
    const all = rows();
    const shown = needle ? all.filter((r) => `${r.label} ${r.key} ${r.hint}`.toLowerCase().includes(needle)) : all;
    const typed = query.trim();
    const { key: asKey, valid } = pageKeyFrom(typed);
    if (typed.startsWith('/') && valid && !all.some((r) => r.key === asKey))
      shown.push({
        key: asKey,
        label: `Add ${asKey}`,
        hint: 'A page of its own',
        symbol: 'plus',
        count: 0,
        edited: false,
        isNew: true,
      });
    return shown;
  }

  function focusOption(index: number, e?: Event) {
    const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
    if (!options.length) return;
    e?.preventDefault();
    options[Math.max(0, Math.min(options.length - 1, index))].focus();
  }

  function renderPages() {
    const shown = visible();
    list.replaceChildren(
      ...(shown.length
        ? shown.map((row, i) =>
            h(
              'li',
              { role: 'presentation' },
              h(
                'button',
                {
                  class: 'option',
                  type: 'button',
                  role: 'option',
                  'aria-selected': String(row.key === key),
                  onclick: () => choose(row.key, row.isNew),
                  onkeydown: (e: KeyboardEvent) => {
                    if (e.key === 'ArrowDown') focusOption(i + 1, e);
                    else if (e.key === 'ArrowUp') {
                      if (i === 0) {
                        e.preventDefault();
                        search.focus();
                      } else focusOption(i - 1, e);
                    }
                  },
                },
                icon(row.symbol),
                h('span', { class: 'text' }, h('strong', {}, row.label), row.hint && h('small', {}, row.hint)),
                row.edited
                  ? h('span', { class: 'pill on' }, 'Edited')
                  : row.count
                    ? h('span', { class: 'pill' }, plural(row.count))
                    : null,
              ),
            ),
          )
        : [h('li', { class: 'empty-row' }, 'No page matches. Type a path that starts with / to add one.')]),
    );
  }

  function renderLines() {
    lineList.replaceChildren(
      ...values.map((value, i) =>
        h(
          'li',
          { class: 'line' },
          h('input', {
            type: 'text',
            maxlength: 200,
            value,
            'aria-label': `Line ${i + 1}`,
            placeholder: 'What should it say?',
            oninput: (e: Event) => {
              values[i] = (e.target as HTMLInputElement).value;
              dirty = true;
            },
            onkeydown: (e: KeyboardEvent) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addLine(i + 1);
              }
            },
          }),
          h(
            'button',
            {
              class: 'iconbtn',
              type: 'button',
              'aria-label': `Remove line ${i + 1}`,
              title: 'Remove this line',
              onclick: () => removeLine(i),
            },
            icon('minus'),
          ),
        ),
      ),
    );
    count.textContent = `${values.filter((v) => v.trim()).length} of ${MAX_LINES_PER_KEY}`;
    add.disabled = values.length >= MAX_LINES_PER_KEY;
  }

  function renderEditor() {
    const row = rows().find((r) => r.key === key);
    heading.textContent = row?.label ?? key;
    where.textContent = key === '*' || key === 'idle' ? (SPECIAL[key]?.hint ?? '') : key;
    mark.replaceChildren(icon(row?.symbol ?? 'fileText', 18));
    reset.disabled = !(key in getOwnLines(petId));
    renderLines();
  }

  function renderAll() {
    renderPages();
    renderEditor();
  }

  function fill() {
    const now = effective(key);
    values = now.length ? [...now] : [''];
    dirty = false;
  }

  function choose(next: string, isNew = false) {
    key = next;
    draft = isNew ? next : null;
    note.textContent = '';
    if (isNew) search.value = query = '';
    fill();
    renderAll();
  }

  function addLine(at = values.length) {
    if (values.length >= MAX_LINES_PER_KEY) return;
    values.splice(at, 0, '');
    dirty = true;
    renderLines();
    lineList.querySelectorAll<HTMLInputElement>('input')[at]?.focus();
  }

  function removeLine(index: number) {
    values.splice(index, 1);
    if (!values.length) values = [''];
    dirty = true;
    renderLines();
    const inputs = lineList.querySelectorAll<HTMLInputElement>('input');
    inputs[Math.min(index, inputs.length - 1)]?.focus();
  }

  const element = h(
    'section',
    { part: 'speech' },
    title,
    h(
      'p',
      {},
      'Pick a page, then write what your buddy says there. Pages are found from this site’s links. A page with no lines, or no page at all, gets a random line. Your lines stay in this browser.',
    ),
    h(
      'div',
      { class: 'speech' },
      h('div', { class: 'pages' }, h('label', { class: 'search' }, icon('search'), search), list),
      h(
        'form',
        {
          class: 'editor',
          onsubmit: (e: Event) => {
            e.preventDefault();
            const lines = parseOwnLines(values.join('\n'));
            if (!lines.length) {
              removeOwnLines(petId, key);
              note.textContent = "Back to the site's lines.";
            } else if (!setOwnLines(petId, key, lines)) {
              note.textContent = 'That is as many pages as can be kept. Remove one first.';
              return;
            } else note.textContent = `Saved ${plural(lines.length)}.`;
            draft = null;
            fill();
            renderAll();
          },
        },
        h('header', {}, mark, h('div', {}, heading, where)),
        lineList,
        h('div', { class: 'row between' }, add, count),
        h('div', { class: 'row actions' }, save, reset),
        note,
      ),
    ),
  );

  return {
    element,
    /** Shows a pet's pages. Lines the visitor is in the middle of writing are left alone. */
    show(id: string, name: string, lines: Lines, found: SitePage[]) {
      const changedPet = id !== petId;
      petId = id;
      shipped = lines;
      pages = found;
      title.textContent = `What ${name} says`;
      if (changedPet) {
        key = '*';
        draft = null;
        note.textContent = '';
        search.value = query = '';
      }
      if (changedPet || !dirty) fill();
      renderAll();
    },
    hide(hidden: boolean) {
      element.hidden = hidden;
    },
  };
}
