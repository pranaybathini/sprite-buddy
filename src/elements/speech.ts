import { getOwnLines, pageKeyFrom, removeOwnLines, setOwnLines } from '../core/own-lines';
import { MAX_LINES_PER_KEY, parseOwnLines, type Lines } from '../core/paths';
import { h } from './dom';

const NEW_PAGE = '\u0000new';

const LABELS: Record<string, string> = {
  '*': 'Any page (a random line)',
  idle: 'While you stay on a page',
};

/**
 * "What your buddy says": the visitor edits the lines of the pet on show, one page at a time. A page
 * they write replaces the site's lines for that page, and "Use the site's lines" gives them back.
 */
export function speechSection() {
  let petId = '';
  let shipped: Lines = {};
  let key = '*';

  const title = h('h2', {}, 'What your buddy says');
  const page = h('select', { onchange: () => choose(page.value) });
  const path = h('input', { type: 'text', maxlength: 200, placeholder: '/blog/*', 'aria-label': 'Page path' });
  const pathField = h('label', { class: 'field', hidden: true }, 'Page path', path);
  const area = h('textarea', { rows: 5, maxlength: MAX_LINES_PER_KEY * 201, spellcheck: 'true' });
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
        listPages();
        fill();
      },
    },
    "Use the site's lines",
  );

  /** What would be said here: the visitor's lines for the page, else the site's. */
  const effective = (k: string) => getOwnLines(petId)[k] ?? shipped[k] ?? [];

  function fill() {
    area.value = effective(key).join('\n');
    area.placeholder = 'One line per row. The buddy picks one at random.';
    reset.disabled = !(key in getOwnLines(petId));
  }

  function choose(value: string) {
    pathField.hidden = value !== NEW_PAGE;
    if (value === NEW_PAGE) {
      area.value = '';
      reset.disabled = true;
      return path.focus();
    }
    key = value;
    fill();
  }

  function listPages() {
    const own = getOwnLines(petId);
    const keys = [...new Set(['*', 'idle', ...Object.keys(shipped), ...Object.keys(own)])];
    const rank = (k: string) => (k === '*' ? 0 : k === 'idle' ? 1 : 2);
    keys.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    page.replaceChildren(
      ...keys.map((k) => h('option', { value: k }, `${LABELS[k] ?? k}${k in own ? ' (edited)' : ''}`)),
      h('option', { value: NEW_PAGE }, 'A new page…'),
    );
    if (!keys.includes(key)) key = '*';
    page.value = pathField.hidden ? key : NEW_PAGE;
  }

  const element = h(
    'section',
    { part: 'speech' },
    title,
    h(
      'p',
      {},
      'Choose a page and write what your buddy says there, one line per row. They stay in this browser. A page with no lines, or a path that is not one, uses a random line from the pages that have some.',
    ),
    h(
      'form',
      {
        onsubmit: (e: Event) => {
          e.preventDefault();
          const lines = parseOwnLines(area.value);
          const target = page.value === NEW_PAGE ? pageKeyFrom(path.value) : { key, valid: true };
          if (!lines.length) {
            removeOwnLines(petId, target.key);
            note.textContent = "Back to the site's lines.";
          } else if (!setOwnLines(petId, target.key, lines)) {
            note.textContent = 'That is as many pages as can be kept. Remove one first.';
          } else {
            key = target.key;
            pathField.hidden = true;
            path.value = '';
            const count = `${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`;
            note.textContent = target.valid
              ? `Saved ${count} for ${LABELS[key]?.toLowerCase() ?? key}.`
              : `That is not a page path, so ${count} will be used on any page.`;
          }
          listPages();
          fill();
        },
      },
      h('label', { class: 'field' }, 'Page', page),
      pathField,
      h('label', { class: 'field' }, 'Lines', area),
      h('div', { class: 'row actions' }, save, reset),
      note,
    ),
  );

  return {
    element,
    /** Shows the pet's pages, leaving a draft alone while the visitor is typing in it. */
    show(id: string, name: string, lines: Lines) {
      const changedPet = id !== petId;
      petId = id;
      shipped = lines;
      title.textContent = `What ${name} says`;
      if (changedPet) {
        key = '*';
        pathField.hidden = true;
        note.textContent = '';
      }
      const typing = (area.getRootNode() as ShadowRoot).activeElement === area;
      listPages();
      if (!typing && pathField.hidden) fill();
    },
    hide(hidden: boolean) {
      element.hidden = hidden;
    },
  };
}
