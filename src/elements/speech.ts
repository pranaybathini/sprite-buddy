import { parseOwnLines } from '../core/paths';
import { MAX_OWN_LINES_TEXT, saveSettings, type Settings } from '../core/settings';
import { h } from './dom';

/** The "what your buddy says" section: the visitor's own speech lines, saved in this browser. */
export function speechSection() {
  const area = h('textarea', {
    rows: 5,
    maxlength: MAX_OWN_LINES_TEXT,
    spellcheck: 'true',
    placeholder: 'Welcome back!\nTime for a stretch?\nYou are doing great.',
  });
  const note = h('div', { class: 'note', role: 'status' });
  const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save lines');
  const clear = h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: () => {
        saveSettings({ lines: '' });
        note.textContent = "Back to the site's own lines.";
      },
    },
    "Use the site's lines",
  );
  const element = h(
    'section',
    { part: 'speech' },
    h('h2', {}, 'What your buddy says'),
    h(
      'p',
      {},
      'Write your own lines, one per row. While you have some, your buddy says only those, on every page. They stay in this browser.',
    ),
    h(
      'form',
      {
        onsubmit: (e: Event) => {
          e.preventDefault();
          const lines = parseOwnLines(area.value);
          saveSettings({ lines: lines.join('\n') });
          note.textContent = lines.length
            ? `Saved ${lines.length} ${lines.length === 1 ? 'line' : 'lines'}.`
            : 'Cleared.';
        },
      },
      h('label', { class: 'field' }, 'Your lines', area),
      h('div', { class: 'row actions' }, save, clear),
      note,
    ),
  );

  return {
    element,
    /** Shows what is saved, leaving a draft alone while the visitor is typing in it. */
    sync(settings: Settings) {
      if ((area.getRootNode() as ShadowRoot).activeElement !== area) area.value = settings.lines;
      clear.disabled = !settings.lines;
    },
  };
}
