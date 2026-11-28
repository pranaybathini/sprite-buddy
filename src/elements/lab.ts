import { addCustomPet, MAX_PETS, removeCustomPet, renameCustomPet } from '../core/custom';
import { PetPlayer } from '../core/player';
import { onSettings, resetSettings, saveSettings, SIZES, type Settings } from '../core/settings';
import { PET_STATES, type Pet, type PetManifest, type PetState } from '../core/types';
import { adoptStyles, h, icon } from './dom';
import { BuddyBase } from './shared';
import { THEME } from './theme';

const CSS = `${THEME}
:host{display:block;max-width:760px;margin-inline:auto;--_tile:144px;container-type:inline-size}
h2{margin:40px 0 12px;font-size:18px;line-height:1.3;text-wrap:balance}
p{margin:0 0 12px;max-width:68ch;color:var(--_muted);text-wrap:pretty}
.stage{display:flex;gap:32px;align-items:center;padding:24px;border-radius:calc(var(--_radius) + 6px);background:var(--_surface)}
.stage .view{flex:none;display:grid;place-items:center;min-width:192px;min-height:208px}
.stage h2{margin:0 0 4px;font-size:24px}
.stage .row{margin-top:12px}
@container (max-width:520px){.stage{flex-direction:column;gap:12px;text-align:center}.stage .row{justify-content:center}}
.manage{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;justify-content:center}
.manage .btn{min-height:30px;padding:0 10px;font-size:12px}
.manage .danger:hover,.manage .danger[data-armed]{border-color:var(--_danger);color:var(--_danger)}
.manage input,.field input{width:100%;min-width:0;min-height:40px;padding:0 12px;border:1px solid var(--_border);border-radius:10px;background:var(--_bg);caret-color:var(--_accent)}
.manage input{min-height:30px;font-size:12px}
.drop{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px 16px;border:2px dashed var(--_border);border-radius:var(--_radius);text-align:center;cursor:pointer;transition:border-color .15s,background-color .15s}
.drop:hover,.drop[data-over]{border-color:var(--_accent);background:var(--_surface)}
.drop:focus-within{outline:2px solid var(--_accent);outline-offset:2px}
.drop input{position:absolute;width:1px;height:1px;opacity:0}
.drop small{color:var(--_muted);font-size:12px}
.drop strong{overflow-wrap:anywhere}
.form{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-top:12px}
.field{flex:1 1 220px;display:grid;gap:4px;font-weight:600;font-size:13px}
.form .btn{min-height:40px;padding:0 22px}
.note{min-height:22px;margin-top:8px;font-size:13px}
.note.error{color:var(--_danger)}
.prefs{max-width:420px}
.prefs .size{display:flex;justify-content:space-between;align-items:center;min-height:44px}
.prefs .size .btn{min-width:44px}
.prefs>.row{margin-top:12px}
.empty{padding:20px;border:1px solid var(--_border);border-radius:var(--_radius)}
`;

const LABELS: Record<PetState, string> = {
  idle: 'Idle',
  runRight: 'Run right',
  runLeft: 'Run left',
  wave: 'Wave',
  jump: 'Jump',
  failed: 'Oops',
  waiting: 'Waiting',
  running: 'Busy',
  review: 'Reviewing',
};
const SIZE_NAMES = { S: 'Small', M: 'Medium', L: 'Large' } as const;

/**
 * <buddy-lab> a settings page for the visitor: pick a pet, preview its animations, add one of
 * their own (kept in this browser only) and change how the buddy behaves.
 *
 * Attributes: pets, pet, size, wander, theme. Use the same values as on <sprite-buddy>.
 * Events: buddy-change, buddy-error.
 */
export class BuddyLabElement extends BuddyBase {
  static observedAttributes = ['pets', 'pet', 'size', 'wander'];

  private root = this.shadowRoot ?? this.attachShadow?.({ mode: 'open' });
  private abort?: AbortController;
  private parts?: ReturnType<BuddyLabElement['build']>;
  private player?: PetPlayer;
  private shown?: Pet;
  private state: PetState = 'idle';
  private file?: File;
  private suggested = '';
  private token = 0;

  connectedCallback() {
    if (!this.parts) {
      adoptStyles(this.root, CSS);
      this.parts = this.build();
      this.root.append(...this.parts.sections);
    }
    this.abort = new AbortController();
    this.abort.signal.addEventListener('abort', onSettings(() => this.render()));
    this.watchCatalog(() => this.render(true));
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.unwatchCatalog();
    this.player?.destroy();
    this.player = this.shown = undefined;
    this.token++;
  }

  attributeChangedCallback(name: string, before: string | null, after: string | null) {
    if (!this.abort || this.abort.signal.aborted || before === after) return;
    if (name === 'pets') this.watchCatalog(() => this.render(true));
    else this.render();
  }

  private build() {
    const sprite = h('span', {});
    const title = h('h2', {}, 'Loading pets');
    const about = h('p', {});
    const states = h('div', { class: 'row', role: 'group', 'aria-label': 'Preview an animation' });
    for (const s of PET_STATES) {
      states.append(h('button', { class: 'btn', type: 'button', 'data-state': s, 'aria-pressed': String(s === this.state), onclick: () => this.preview(s) }, LABELS[s]));
    }
    const stage = h('div', { class: 'stage', part: 'stage' }, h('div', { class: 'view' }, sprite), h('div', {}, title, about, states));

    const list = h('ul', { class: 'tiles', part: 'pets' });
    const picker = h('section', { part: 'picker' }, h('h2', {}, 'Choose your buddy'), list);

    const input = h('input', { type: 'file', multiple: true, accept: '.webp,.png,.json,image/webp,image/png,application/json', onchange: () => input.files && void this.take(input.files) });
    const dropText = h('strong', {}, 'Drop a spritesheet here or choose a file');
    const drop = h('label', { class: 'drop' }, icon('upload'), dropText, h('small', {}, 'WebP or PNG, 1536 pixels wide. Add its pet.json too to fill in the name.'), input);
    for (const type of ['dragenter', 'dragover'] as const)
      drop.addEventListener(type, (e) => {
        e.preventDefault();
        drop.toggleAttribute('data-over', true);
      });
    drop.addEventListener('dragleave', () => drop.removeAttribute('data-over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.removeAttribute('data-over');
      if (e.dataTransfer) void this.take(e.dataTransfer.files);
    });
    const name = h('input', { type: 'text', maxlength: 48, placeholder: 'What should they be called?' });
    const submit = h('button', { class: 'btn primary', type: 'submit', disabled: true }, 'Add pet');
    const note = h('div', { class: 'note', role: 'status' });
    const form = h('form', { onsubmit: (e: Event) => void this.add(e) }, drop, h('div', { class: 'form' }, h('label', { class: 'field' }, 'Name', name), submit), note);
    const upload = h(
      'section',
      { part: 'upload' },
      h('h2', {}, 'Add your own'),
      h('p', {}, 'The image is checked and saved in this browser only. It is never uploaded, and clearing site data removes it.'),
      form,
    );

    const prefs = h('div', { class: 'prefs' });
    const behaviour = h('section', { part: 'settings' }, h('h2', {}, 'Behaviour'), prefs);
    return { sections: [stage, picker, upload, behaviour], sprite, title, about, states, list, input, dropText, name, submit, note, prefs };
  }

  private render(listChanged = false) {
    const parts = this.parts!;
    const settings = this.settings;
    if (listChanged) this.renderList();
    for (const tile of parts.list.querySelectorAll<HTMLElement>('.tile')) tile.setAttribute('aria-pressed', String(tile.dataset.id === this.chosen?.id));
    parts.submit.disabled = !this.file || this.catalog.filter((i) => i.custom).length >= MAX_PETS;
    this.renderPrefs(settings);
    void this.renderStage();
  }

  private async renderStage() {
    const parts = this.parts!;
    const item = this.chosen;
    const token = ++this.token;
    if (!item) {
      parts.title.textContent = 'No pets yet';
      parts.about.textContent = 'This site has not provided any pets. You can add one of your own below.';
      parts.states.hidden = true;
      return;
    }
    try {
      const pet = await item.load();
      if (token !== this.token) return;
      parts.title.textContent = item.name;
      parts.about.textContent = pet.description ?? '';
      parts.states.hidden = false;
      if (!this.player) this.player = new PetPlayer(parts.sprite, pet, { width: 192, state: this.state, onDone: () => this.preview('idle') });
      else if (pet.sheet !== this.shown?.sheet) this.player.setPet(pet);
      if (this.shown && pet.sheet !== this.shown.sheet) this.emit('buddy-change', { pet });
      this.shown = pet;
    } catch (e) {
      if (token !== this.token) return;
      parts.title.textContent = item.name;
      parts.about.textContent = 'This pet could not be loaded. Choose another one.';
      parts.states.hidden = true;
      this.player?.destroy();
      this.player = this.shown = undefined;
      this.fail(e);
    }
  }

  private preview(state: PetState) {
    this.state = state;
    this.player?.setState(state);
    for (const b of this.parts!.states.querySelectorAll<HTMLElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.state === state));
  }

  private renderList() {
    const { list } = this.parts!;
    list.replaceChildren(
      ...this.catalog.map((item) => {
        const tile = h(
          'button',
          {
            class: 'tile',
            type: 'button',
            'data-id': item.id,
            onclick: () => {
              saveSettings({ pet: item.id, away: false });
              this.preview('wave');
            },
          },
          this.thumb(item, 88),
          h('span', { class: 'name' }, item.name),
        );
        return h('li', {}, tile, item.custom && this.manage(item.id, item.name));
      }),
    );
  }

  /** Rename and remove controls for a visitor's own pet. Removing needs a second press. */
  private manage(id: string, name: string) {
    const row = h('div', { class: 'manage' });
    const rename = h('button', { class: 'btn', type: 'button', 'aria-label': `Rename ${name}` }, 'Rename');
    const remove = h('button', { class: 'btn danger', type: 'button', 'aria-label': `Remove ${name}` }, 'Remove');
    const failed = (e: unknown) => {
      this.say('That change could not be saved.', true);
      this.fail(e);
    };
    rename.addEventListener('click', () => {
      const field = h('input', { type: 'text', maxlength: 48, 'aria-label': `New name for ${name}` });
      field.value = name;
      let done = false;
      const finish = (save: boolean) => {
        if (done) return;
        done = true;
        row.replaceChildren(rename, remove);
        if (save && field.value.trim() && field.value.trim() !== name) renameCustomPet(id, field.value).catch(failed);
      };
      field.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        e.preventDefault();
        finish(e.key === 'Enter');
        rename.focus();
      });
      field.addEventListener('blur', () => finish(true));
      row.replaceChildren(field);
      field.select();
    });
    const disarm = () => {
      remove.removeAttribute('data-armed');
      remove.textContent = 'Remove';
    };
    remove.addEventListener('click', () => {
      if (!remove.hasAttribute('data-armed')) {
        remove.setAttribute('data-armed', '');
        remove.textContent = 'Confirm';
        return;
      }
      removeCustomPet(id).then(() => this.say(`${name} was removed.`), failed);
    });
    remove.addEventListener('blur', disarm);
    row.append(rename, remove);
    return row;
  }

  private renderPrefs(settings: Settings) {
    const { prefs } = this.parts!;
    const focused = (this.root.activeElement as HTMLElement | null)?.dataset.key;
    const toggle = (key: string, label: string, on: boolean, patch: Partial<Settings>) =>
      h('button', { class: 'switch', type: 'button', role: 'switch', 'data-key': key, 'aria-checked': String(on), onclick: () => saveSettings(patch) }, label);
    prefs.replaceChildren(
      toggle('away', 'Show the buddy on pages', !settings.away, { away: !settings.away }),
      h(
        'div',
        { class: 'size' },
        h('span', {}, 'Size'),
        h(
          'div',
          { class: 'row', role: 'group', 'aria-label': 'Size' },
          ...(Object.keys(SIZES) as Settings['size'][]).map((s) =>
            h('button', { class: 'btn', type: 'button', 'data-key': `size-${s}`, 'aria-label': SIZE_NAMES[s], 'aria-pressed': String(settings.size === s), onclick: () => saveSettings({ size: s }) }, s),
          ),
        ),
      ),
      toggle('wander', 'Wander around', settings.wander, { wander: !settings.wander }),
      toggle('look', 'Watch the cursor', settings.look, { look: !settings.look }),
      toggle('talk', 'Speech bubbles', settings.talk, { talk: !settings.talk }),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'btn', type: 'button', 'data-key': 'corner', onclick: () => saveSettings({ x: 0, y: 0 }) }, 'Back to corner'),
        h('button', { class: 'btn', type: 'button', 'data-key': 'reset', onclick: () => resetSettings() }, 'Reset settings'),
      ),
    );
    if (focused) prefs.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
  }

  private say(message: string, error = false) {
    const { note } = this.parts!;
    note.textContent = message;
    note.classList.toggle('error', error);
  }

  /** Takes a spritesheet and, when one comes with it, the pet.json that names the pet. */
  private async take(files: FileList) {
    const all = Array.from(files);
    const sheet = all.find((f) => /^image\/(webp|png)$/.test(f.type));
    const json = all.find((f) => f.name.toLowerCase().endsWith('.json'));
    this.say('');
    if (!sheet) return this.say('Add the spritesheet image too. A pet.json on its own has no pictures in it.', true);
    const parts = this.parts!;
    this.file = sheet;
    parts.dropText.textContent = sheet.name;
    parts.submit.disabled = false;
    let name = sheet.name.replace(/\.(webp|png)$/i, '').replace(/[-_]?spritesheet$/i, '');
    if (json && json.size < 100_000) {
      try {
        const meta = JSON.parse(await json.text()) as PetManifest;
        if (typeof meta.displayName === 'string') name = meta.displayName;
      } catch {
        this.say('The pet.json could not be read, so type a name instead.', true);
      }
    }
    // replace an earlier suggestion, never something the visitor typed
    if (!parts.name.value || parts.name.value === this.suggested) parts.name.value = this.suggested = name.slice(0, 48);
  }

  private async add(e: Event) {
    e.preventDefault();
    const parts = this.parts!;
    if (!this.file || parts.submit.disabled) return;
    parts.submit.disabled = true;
    parts.submit.textContent = 'Adding…';
    try {
      const pet = await addCustomPet(this.file, { name: parts.name.value });
      this.file = undefined;
      parts.name.value = parts.input.value = '';
      parts.dropText.textContent = 'Drop a spritesheet here or choose a file';
      saveSettings({ pet: pet.id, away: false });
      this.say(`${pet.name} is now your buddy.`);
    } catch (err) {
      this.say(err instanceof Error ? err.message : 'That pet could not be added.', true);
    } finally {
      parts.submit.textContent = 'Add pet';
      parts.submit.disabled = !this.file;
    }
  }
}
