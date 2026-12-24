import { followPageScheme } from './scheme';
import { chatEndpoint } from '../core/chat-endpoint';
import { MAX_PETS } from '../core/custom';
import { fetchLines, mergeLines } from '../core/lines';
import { onOwnLines } from '../core/own-lines';
import type { Lines } from '../core/paths';
import { PetPlayer } from '../core/player';
import { forgetSearches } from '../core/recent';
import { onSettings, resetSettings, saveSettings, type Settings } from '../core/settings';
import { PET_STATES, type Pet, type PetState } from '../core/types';
import type { CatalogItem } from '../core/catalog';
import { action, restoreFocus, sizePicker, toggle } from './controls';
import type { IconName } from './icons';
import { adoptStyles, h, icon } from './dom';
import { LAB_CSS } from './lab-styles';
import { ownPetControls } from './own-pet';
import { BuddyBase, type FeatureName } from './shared';
import { ALT_LABEL, MOD_LABEL } from './shortcuts';
import { findPages } from './pages';
import { searchSection } from './search-editor';
import { speechSection } from './speech';
import { uploadSection } from './upload';
import { extraRows } from './extras';

const linesCache = new Map<string, Promise<Lines>>();
/** Fetches a lines file once per page, forgetting failures so they can be tried again. */
function cachedLines(url: string) {
  let hit = linesCache.get(url);
  if (!hit) {
    linesCache.set(url, (hit = fetchLines(url)));
    hit.catch(() => linesCache.delete(url));
  }
  return hit;
}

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

const SHORTCUTS: [keys: string[], what: string, feature?: string][] = [
  [[MOD_LABEL.trim(), 'K'], 'Search the pages of the site', 'search'],
  [[ALT_LABEL, 'C'], 'Send it back to the corner, from anywhere on the page', 'corner'],
  [[ALT_LABEL, 'H'], 'Hide it, or bring it back', 'hide'],
  [['Tab'], 'Focus it, then:'],
  [['Arrow keys'], 'Move it a little (hold Shift for a lot)'],
  [['Home'], 'Back to the corner'],
  [['Esc'], 'Close the menu, the search, the chat or a speech bubble'],
];

function startOver() {
  resetSettings();
  forgetSearches();
}

/**
 * <buddy-lab> a settings page for the visitor: pick a pet, preview its animations, add one of
 * their own (kept in this browser only), change how the buddy behaves and write what it says.
 *
 * Attributes: pets, pet, size, wander, lines, theme. Use the same values as on <sprite-buddy>.
 * Events: buddy-change, buddy-error.
 */
export class BuddyLabElement extends BuddyBase {
  static observedAttributes = ['pets', 'pet', 'size', 'wander', 'lines', 'features', 'chat-url'];

  private root = this.shadowRoot ?? this.attachShadow?.({ mode: 'open' });
  private abort?: AbortController;
  private parts?: ReturnType<BuddyLabElement['build']>;
  private player?: PetPlayer;
  private shown?: Pet;
  private state: PetState = 'idle';
  private token = 0;
  private speechToken = 0;

  connectedCallback() {
    if (!this.parts) {
      adoptStyles(this.root, LAB_CSS);
      this.parts = this.build();
      this.root.append(...this.parts.sections);
    }
    this.abort = new AbortController();
    followPageScheme(this, this.abort.signal);
    this.abort.signal.addEventListener(
      'abort',
      onSettings(() => this.render()),
    );
    this.abort.signal.addEventListener(
      'abort',
      onOwnLines(() => this.render()),
    );
    this.watchCatalog(() => this.render(true));
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.unwatchCatalog();
    this.player?.destroy();
    this.player = this.shown = undefined;
    this.token++;
    this.speechToken++;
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
      states.append(
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            'data-state': s,
            'aria-pressed': String(s === this.state),
            onclick: () => this.preview(s),
          },
          LABELS[s],
        ),
      );
    }
    const stage = h(
      'div',
      { class: 'stage', part: 'stage' },
      h('div', { class: 'view' }, sprite),
      h('div', {}, h('div', { class: 'eyebrow' }, 'Your companion'), title, about, states),
    );

    const list = h('ul', { class: 'tiles', part: 'pets' });
    const picker = h('section', { part: 'picker' }, h('h2', {}, 'Choose your buddy'), list);

    const upload = uploadSection();

    const prefs = h('div', { class: 'prefs' });
    const behaviour = h('section', { part: 'settings' }, h('h2', {}, 'Behaviour'), prefs);
    const speech = speechSection();
    const search = searchSection();
    const shortcuts = h(
      'section',
      { part: 'shortcuts' },
      h('h2', {}, 'Keyboard shortcuts'),

      h(
        'dl',
        { class: 'keys' },
        ...SHORTCUTS.flatMap(([keys, what, feature]) => {
          const attrs = feature ? { 'data-feature': feature } : {};
          return [h('dt', attrs, ...keys.map((k) => h('kbd', {}, k))), h('dd', attrs, what)];
        }),
      ),
    );
    return {
      sections: [stage, picker, upload.element, behaviour, speech.element, search.element, shortcuts],
      picker,
      shortcuts,
      upload,
      speech,
      search,
      sprite,
      title,
      about,
      states,
      list,
      prefs,
    };
  }

  private render(listChanged = false) {
    const parts = this.parts!;
    const settings = this.settings;
    if (listChanged) this.renderList();
    for (const tile of parts.list.querySelectorAll<HTMLElement>('.tile'))
      tile.setAttribute('aria-pressed', String(tile.dataset.id === this.chosen?.id));
    parts.upload.setFull(this.catalog.filter((i) => i.custom).length >= MAX_PETS);
    this.applyFeatures();
    this.renderPrefs(settings);
    void this.renderSpeech();
    void this.renderStage();
  }

  /** Leaves out the sections and shortcut rows the site did not list in `features`. */
  private applyFeatures() {
    const { picker, upload, shortcuts } = this.parts!;
    picker.hidden = !this.feature('pets');
    upload.element.hidden = !this.feature('pets') || !this.feature('upload');
    shortcuts.hidden = !this.feature('shortcuts');
    for (const row of shortcuts.querySelectorAll<HTMLElement>('[data-feature]'))
      row.hidden = !this.feature(row.dataset.feature as FeatureName);
  }

  /** Shows the lines of the pet on screen: the site's file, the pet's own file and the visitor's edits. */
  private async renderSpeech() {
    const { speech, search } = this.parts!;
    const item = this.chosen;
    const token = ++this.speechToken;
    const talk = !!item && this.feature('talk');
    speech.hide(!talk);
    search.element.hidden = !this.feature('search');
    const [shipped, pages, site] = await Promise.all([
      talk ? this.shippedLines(item) : {},
      findPages(this.getAttribute('sitemap')),
      this.siteIndex(),
    ]);
    if (token !== this.speechToken) return;
    if (talk) speech.show(item.id, item.name, shipped, pages);
    search.show(new Set([...pages.map((p) => p.path), ...site.map((e) => e.path)]).size);
  }

  private async shippedLines(item: CatalogItem): Promise<Lines> {
    const load = (url: string | null) => (url ? cachedLines(url) : Promise.resolve({}));
    try {
      return mergeLines(await load(this.getAttribute('lines')), await load(item.lines));
    } catch (e) {
      this.fail(e);
      return {};
    }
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
      if (!this.player)
        this.player = new PetPlayer(parts.sprite, pet, {
          width: 192,
          state: this.state,
          onDone: () => this.preview('idle'),
        });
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
    for (const b of this.parts!.states.querySelectorAll<HTMLElement>('button'))
      b.setAttribute('aria-pressed', String(b.dataset.state === state));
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
        return h(
          'li',
          {},
          tile,
          item.custom &&
            ownPetControls(item.id, item.name, {
              announce: (message) => this.parts?.upload.announce(message),
              failed: (e) => {
                this.parts?.upload.announce('That change could not be saved.', true);
                this.fail(e);
              },
            }),
        );
      }),
    );
  }

  private renderPrefs(settings: Settings) {
    const { prefs } = this.parts!;
    const focused = (this.root.activeElement as HTMLElement | null)?.dataset.key;
    const behaviour = (key: 'wander' | 'look' | 'talk' | 'search' | 'chat', label: string, symbol: IconName) =>
      toggle(key, label, settings[key], () => saveSettings({ [key]: !settings[key] }), symbol);
    prefs.replaceChildren(
      ...[
        this.feature('hide') &&
          toggle(
            'away',
            'Show the buddy on pages',
            !settings.away,
            () => saveSettings({ away: !settings.away }),
            'eye',
          ),
        this.feature('size') &&
          h('div', { class: 'size' }, icon('scaling'), h('span', {}, 'Size'), sizePicker(settings.size)),
        this.feature('wander') && behaviour('wander', 'Wander around', 'footprints'),
        this.feature('look') && behaviour('look', 'Watch the cursor', 'mousePointer2'),
        this.feature('talk') && behaviour('talk', 'Speech bubbles', 'messageCircle'),
        this.feature('search') && behaviour('search', 'Page search', 'search'),
        this.feature('chat') &&
          chatEndpoint(this.getAttribute('chat-url'), location.origin) &&
          behaviour('chat', 'Chat', 'messageCircle'),
        ...extraRows('size'),
        h(
          'div',
          { class: 'row' },
          this.feature('corner') &&
            action('corner', 'Back to corner', () => saveSettings({ x: 0, y: 0 }), `${ALT_LABEL} C`, 'locateFixed'),
          this.feature('hide') &&
            action(
              'hide',
              settings.away ? 'Show buddy' : 'Hide buddy',
              () => saveSettings({ away: !settings.away }),
              `${ALT_LABEL} H`,
              settings.away ? 'eye' : 'eyeOff',
            ),
          action('reset', 'Reset settings', startOver, undefined, 'undo2'),
        ),
      ].flatMap((row) => (row ? [row] : [])),
    );
    restoreFocus(prefs, focused);
  }
}
