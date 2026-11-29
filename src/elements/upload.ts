import { addCustomPet } from '../core/custom';
import { saveSettings } from '../core/settings';
import type { PetManifest } from '../core/types';
import { h, icon } from './dom';

const PROMPT = 'Drop a spritesheet here or choose a file';
const MAX_JSON_BYTES = 100_000;

/** The "add your own" section: choose or drop a sheet, name it and save it in this browser. */
export function uploadSection() {
  let file: File | undefined;
  let suggested = '';
  let full = false;

  const input = h('input', {
    type: 'file',
    multiple: true,
    accept: '.webp,.png,.json,image/webp,image/png,application/json',
    onchange: () => input.files && void take(input.files),
  });
  const dropText = h('strong', {}, PROMPT);
  const drop = h(
    'label',
    { class: 'drop' },
    icon('imagePlus', 24),
    dropText,
    h('small', {}, 'WebP or PNG, 1536 pixels wide. Add its pet.json too to fill in the name.'),
    input,
  );
  const name = h('input', { type: 'text', maxlength: 48, placeholder: 'What should they be called?' });
  const submit = h('button', { class: 'btn primary', type: 'submit', disabled: true }, 'Add pet');
  const note = h('div', { class: 'note', role: 'status' });
  const form = h(
    'form',
    { onsubmit: (e: Event) => void add(e) },
    drop,
    h('div', { class: 'form' }, h('label', { class: 'field' }, 'Name', name), submit),
    note,
  );
  const element = h(
    'section',
    { part: 'upload' },
    h('h2', {}, 'Add your own'),
    h(
      'p',
      {},
      'The image is checked and saved in this browser only. It is never uploaded, and clearing site data removes it.',
    ),
    form,
  );

  for (const type of ['dragenter', 'dragover'] as const) {
    drop.addEventListener(type, (e) => {
      e.preventDefault();
      drop.toggleAttribute('data-over', true);
    });
  }
  drop.addEventListener('dragleave', () => drop.removeAttribute('data-over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.removeAttribute('data-over');
    if (e.dataTransfer) void take(e.dataTransfer.files);
  });

  function announce(message: string, error = false) {
    note.textContent = message;
    note.classList.toggle('error', error);
  }

  const refresh = () => (submit.disabled = !file || full);

  /** Takes a spritesheet and, when one comes with it, the pet.json that names the pet. */
  async function take(files: FileList) {
    const all = Array.from(files);
    const sheet = all.find((f) => /^image\/(webp|png)$/.test(f.type));
    const json = all.find((f) => f.name.toLowerCase().endsWith('.json'));
    announce('');
    if (!sheet) {
      return announce('Add the spritesheet image too. A pet.json on its own has no pictures in it.', true);
    }
    file = sheet;
    dropText.textContent = sheet.name;
    refresh();
    let suggestion = sheet.name.replace(/\.(webp|png)$/i, '').replace(/[-_]?spritesheet$/i, '');
    if (json && json.size < MAX_JSON_BYTES) {
      try {
        const meta = JSON.parse(await json.text()) as PetManifest | null;
        if (typeof meta?.displayName === 'string') suggestion = meta.displayName;
      } catch {
        announce('The pet.json could not be read, so type a name instead.', true);
      }
    }
    // replace an earlier suggestion, never something the visitor typed
    if (!name.value || name.value === suggested) name.value = suggested = suggestion.slice(0, 48);
  }

  async function add(e: Event) {
    e.preventDefault();
    if (!file || submit.disabled) return;
    submit.disabled = true;
    submit.textContent = 'Adding…';
    try {
      const pet = await addCustomPet(file, { name: name.value });
      file = undefined;
      name.value = input.value = '';
      dropText.textContent = PROMPT;
      saveSettings({ pet: pet.id, away: false });
      announce(`${pet.name} is now your buddy.`);
    } catch (err) {
      announce(err instanceof Error ? err.message : 'That pet could not be added.', true);
    } finally {
      submit.textContent = 'Add pet';
      refresh();
    }
  }

  return {
    element,
    announce,
    /** Disables adding once the visitor has as many pets as are allowed. */
    setFull(value: boolean) {
      full = value;
      refresh();
    },
  };
}
