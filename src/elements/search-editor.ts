import { MAX_ENTRIES, getSearchEntries, setSearchEntries, type SearchEntry } from '../core/own-search';
import { h, icon } from './dom';
import { MOD_LABEL } from './shortcuts';

interface Row {
  title: string;
  path: string;
}

/**
 * "Customize search": the visitor's own results for the page search, one row each. A row whose path
 * the site already has renames that page; any other path adds a new result.
 */
export function searchSection() {
  let rows: Row[] = [];
  let dirty = false;

  const list = h('ul', { class: 'lines entries' });
  const note = h('div', { class: 'note', 'aria-live': 'polite' });
  const found = h('p', {});
  const add = h('button', { class: 'btn', type: 'button', onclick: () => addRow() }, icon('plus', 15), 'Add result');
  const reset = h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: () => {
        setSearchEntries([]);
        note.textContent = 'Back to the pages found on the site.';
        fill();
        render();
      },
    },
    icon('undo2', 15),
    'Clear my results',
  );

  function fill() {
    rows = getSearchEntries().map(({ title, path }) => ({ title, path }));
    dirty = false;
  }

  function addRow(at = rows.length) {
    if (rows.length >= MAX_ENTRIES) return;
    rows.splice(at, 0, { title: '', path: '/' });
    dirty = true;
    render();
    list.querySelectorAll<HTMLInputElement>('li input')[at * 2]?.focus();
  }

  function removeRow(index: number) {
    rows.splice(index, 1);
    dirty = true;
    render();
  }

  function render() {
    list.replaceChildren(
      ...rows.map((row, i) =>
        h(
          'li',
          { class: 'line entry' },
          h('input', {
            type: 'text',
            maxlength: 60,
            value: row.title,
            placeholder: 'Name, like Pricing',
            'aria-label': `Result ${i + 1} name`,
            oninput: (e: Event) => {
              row.title = (e.target as HTMLInputElement).value;
              dirty = true;
            },
          }),
          h('input', {
            type: 'text',
            maxlength: 200,
            value: row.path,
            placeholder: '/pricing',
            spellcheck: 'false',
            'aria-label': `Result ${i + 1} path`,
            oninput: (e: Event) => {
              row.path = (e.target as HTMLInputElement).value;
              dirty = true;
            },
          }),
          h(
            'button',
            {
              class: 'iconbtn',
              type: 'button',
              'aria-label': `Remove result ${i + 1}`,
              title: 'Remove this result',
              onclick: () => removeRow(i),
            },
            icon('minus'),
          ),
        ),
      ),
    );
    if (!rows.length) list.append(h('li', { class: 'empty-row' }, 'No results of your own yet.'));
    add.disabled = rows.length >= MAX_ENTRIES;
    reset.disabled = !getSearchEntries().length && !rows.length;
  }

  fill();
  render();

  const element = h(
    'section',
    { part: 'search' },
    h('h2', {}, 'Customize search'),
    h(
      'p',
      {},
      `Press ${MOD_LABEL}K on any page, or use the magnifier under your buddy, to search this site's pages. Pages are found from the site's links. Add your own results here, or give a page a new name by using its path. They stay in this browser.`,
    ),
    h(
      'form',
      {
        class: 'editor',
        onsubmit: (e: Event) => {
          e.preventDefault();
          const bad = rows.find((r) => r.title.trim() && !/^\/\S*$/.test(r.path.trim()));
          if (bad) {
            note.textContent = 'A path starts with /, like /pricing.';
            return;
          }
          const entries: SearchEntry[] = rows
            .filter((r) => r.path.trim() !== '/' || r.title.trim())
            .map((r) => ({ title: r.title, path: r.path.trim(), hint: '' }));
          const saved = setSearchEntries(entries);
          note.textContent = `Saved ${saved.length} ${saved.length === 1 ? 'result' : 'results'}.`;
          fill();
          render();
        },
      },
      list,
      h('div', { class: 'row between' }, add),
      h('div', { class: 'row actions' }, h('button', { class: 'btn primary', type: 'submit' }, 'Save results'), reset),
      note,
    ),
    found,
  );

  return {
    element,
    /** Tells the visitor how many pages were found, and refreshes the rows unless they are mid-edit. */
    show(pageCount: number) {
      found.textContent = `${pageCount} ${pageCount === 1 ? 'page' : 'pages'} found on this site.`;
      if (!dirty) fill();
      render();
    },
  };
}
