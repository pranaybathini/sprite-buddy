import { followPageScheme } from './scheme';
import type { CatalogItem } from '../core/catalog';
import { chatEndpoint } from '../core/chat-endpoint';
import { getOwnLines, onOwnLines } from '../core/own-lines';
import { getSearchEntries, onSearchEntries } from '../core/own-search';
import { lookDirection, matchPath } from '../core/paths';
import { PetPlayer } from '../core/player';
import { onSettings, saveSettings, SIZES, type Settings } from '../core/settings';
import { PET_STATES, ROWS_V2, type Pet, type PetState } from '../core/types';
import { BUDDY_CSS } from './buddy-styles';
import { restoreFocus } from './controls';
import { dockTool, labelTool, TOOL_NAMES } from './dock';
import { adoptStyles, h, idle } from './dom';
import type { chatPanel } from './chat';
import { bindGestures } from './gestures';
import { buildMenu, petPages, petPicker, placeBeside, PETS_PER_PAGE, safeHref } from './menu';
import { listSettings } from '../core/extras';
import { findPages } from './pages';
import { mergeEntries, questionFor, searchPalette } from './search';
import { BuddyBase, MENU_FEATURES } from './shared';
import { isForPage, isSearchShortcut, shortcutFor } from './shortcuts';
import { Talker } from './talker';
import { Walker } from './walker';

/**
 * <sprite-buddy> a companion that sits in the corner of the page. It can be dragged, moved with
 * the arrow keys, hidden and customised by the visitor. `inline` places it in the page flow.
 *
 * Attributes: pets, pet, size (S M L), wander, lines, lab-url, hide-on, inline, features, sitemap,
 * search-index, chat-url, theme, and search-label, chat-label, settings-label, lab-label for the dock.
 * Slots: icon-search, icon-chat, icon-settings, icon-lab, each holding the icon of one dock button.
 * Events: buddy-click, buddy-change, buddy-error, buddy-navigate (cancelable, from the page search).
 *
 * Members must not share a name with an attribute: React and Vue would assign them as properties.
 */
export class SpriteBuddyElement extends BuddyBase {
  static observedAttributes = [
    'pets',
    'pet',
    'size',
    'wander',
    'lines',
    'lab-url',
    'hide-on',
    'inline',
    'features',
    'chat-url',
    'chat-view',
    'chat-greeting',
    'chat-suggestions',
    ...TOOL_NAMES.map((name) => `${name}-label`),
  ];

  private root = this.shadowRoot ?? this.attachShadow?.({ mode: 'open' });
  private box = h('div', { class: 'buddy', part: 'buddy' });
  private sprite = h('span', { part: 'sprite' });
  private button = h('button', { class: 'pet', type: 'button', part: 'pet' }, this.sprite);
  private panel?: HTMLElement;
  private dock?: HTMLElement;
  /** The page of the pet picker that is showing. */
  private page = 0;
  private palette?: ReturnType<typeof searchPalette>;
  private chatWindow?: ReturnType<typeof chatPanel>;
  private back?: HTMLButtonElement;
  private player?: PetPlayer;
  private current?: Pet;
  private abort?: AbortController;
  private gestures?: ReturnType<typeof bindGestures>;
  private position = { x: 0, y: 0 };
  private petToken = 0;
  private tilesStale = true;
  private path = '';
  private actTimer?: ReturnType<typeof setTimeout>;
  private lookTimer?: ReturnType<typeof setTimeout>;

  private walker = new Walker({
    enabled: () => this.live && !this.isInline && this.settings.wander && !this.player?.reducedMotion,
    busy: () =>
      !!this.gestures?.dragging ||
      !!this.panel ||
      !!this.palette ||
      !!this.chatWindow ||
      this.talker.showing ||
      document.hidden ||
      this.player?.state !== 'idle' ||
      this.box.matches(':hover') ||
      !!this.root.activeElement,
    position: () => this.position,
    room: () => document.documentElement.clientWidth - this.box.offsetWidth - 32,
    move: (x, y) => this.place(x, y),
    animate: (state) => this.player?.setState(state),
    arrived: () => saveSettings(this.position),
  });

  private talker = new Talker({
    anchor: () => this.box,
    canShow: () => !!this.current && !this.settings.away && !this.panel && !this.palette && !this.chatWindow,
    canChat: () =>
      !!this.current &&
      this.feature('talk') &&
      this.settings.talk &&
      !document.hidden &&
      !this.gestures?.dragging &&
      !this.panel &&
      !this.palette &&
      !this.chatWindow,
    spoke: () => {
      if (!this.walker.walking) this.play('wave', 1500);
    },
  });

  connectedCallback() {
    if (!this.gestures) {
      adoptStyles(this.root, BUDDY_CSS);
      this.gestures = this.bindPet();
      this.box.addEventListener('keydown', (e) => e.key === 'Escape' && this.talker.hush());
    }
    this.abort = new AbortController();
    followPageScheme(this, this.abort.signal);
    const { signal } = this.abort;
    window.addEventListener('resize', () => this.place(), { signal });
    window.addEventListener('pointermove', (e) => this.follow(e), { signal, passive: true });
    window.addEventListener('pointerdown', (e) => !e.composedPath().includes(this) && this.closePanel(), { signal });
    // listened for on the window: Safari does not focus a button that is clicked
    window.addEventListener('keydown', (e) => e.key === 'Escape' && this.closePanel(true), { signal });
    window.addEventListener('keydown', (e) => this.escape(e), { signal });
    window.addEventListener('keydown', (e) => this.shortcut(e), { signal });
    document.addEventListener('visibilitychange', () => this.schedule(), { signal });
    signal.addEventListener(
      'abort',
      onSettings(() => this.render()),
    );
    signal.addEventListener(
      'abort',
      onOwnLines(() => this.render()),
    );
    signal.addEventListener(
      'abort',
      onSearchEntries(() => void this.fillSearch()),
    );
    // single page apps change the address without a load event, so the path is checked twice a second
    this.path = location.pathname;
    const watch = setInterval(() => this.checkPath(), 500);
    signal.addEventListener('abort', () => clearInterval(watch));
    // wait for a quiet moment so the pet never slows the first paint
    idle(() => {
      if (signal.aborted) return;
      this.watchCatalog(() => this.render(true));
      void this.loadLines();
    });
  }

  disconnectedCallback() {
    this.abort?.abort();
    this.unwatchCatalog();
    this.clear();
  }

  attributeChangedCallback(name: string, before: string | null, after: string | null) {
    if (!this.live || before === after) return;
    if (name === 'pets') this.watchCatalog(() => this.render(true));
    else if (name === 'lines') void this.loadLines();
    else if (name.endsWith('-label')) this.syncLabels();
    else if (name === 'features') {
      void this.loadLines();
      if (this.chosen) void this.loadPetLines(this.chosen);
      this.render();
    } else this.render();
  }

  /** Plays an animation, then returns to idle. `idle` stops the current one. */
  play(state: PetState, ms = 2400) {
    if (!this.player || !PET_STATES.includes(state)) return;
    this.walker.stop();
    clearTimeout(this.actTimer);
    this.player.setState(state);
    if (state !== 'idle') {
      this.actTimer = setTimeout(() => this.player?.setState('idle'), state === 'jump' ? 900 : ms);
    }
    this.walker.schedule();
  }

  /** Shows a speech bubble. */
  say(message: string, ms?: number) {
    this.talker.say(message, ms);
  }

  /** Hides the pet. The visitor can bring it back from the tab at the edge of the screen. */
  hide() {
    this.closePanel();
    this.closeChat();
    saveSettings({ away: true });
  }

  show() {
    saveSettings({ away: false });
  }

  /** Ctrl or Cmd and K toggles the page search, Alt+H hides the buddy or brings it back, Alt+C sends it to its corner. */
  private shortcut(e: KeyboardEvent) {
    if (isSearchShortcut(e)) {
      if (!this.current || this.isInline || this.settings.away || !this.searchOn) return;
      e.preventDefault();
      return this.palette ? this.closeSearch(true) : this.openSearch();
    }
    const action = shortcutFor(e);
    if (!action || !this.feature(action === 'toggle' ? 'hide' : 'corner') || (!this.current && !this.settings.away))
      return;
    e.preventDefault();
    if (action === 'toggle') return this.settings.away ? this.show() : this.hide();
    if (!this.settings.away && !this.isInline) saveSettings({ x: 0, y: 0 });
  }

  private get live() {
    return !!this.abort && !this.abort.signal.aborted;
  }

  private get isInline() {
    return this.hasAttribute('inline');
  }

  /** Search is offered by the site and not switched off by the visitor. */
  private get searchOn() {
    return this.feature('search') && this.settings.search;
  }

  private get petName() {
    return this.chosen?.name ?? this.current?.name ?? 'your buddy';
  }

  /** The chat address, only when it is safe to send a conversation there. */
  private get chatUrl() {
    return chatEndpoint(this.getAttribute('chat-url'), location.origin);
  }

  /** Chat is offered by the site, has an address and is not switched off by the visitor. */
  private get chatOn() {
    return this.feature('chat') && this.settings.chat && !!this.chatUrl;
  }

  private get hiddenHere() {
    return (this.getAttribute('hide-on') ?? '').split(',').some((p) => p.trim() && matchPath(p, location.pathname));
  }

  private async loadLines() {
    if (!this.feature('talk')) return this.schedule();
    try {
      await this.talker.load(this.getAttribute('lines'));
    } catch (e) {
      this.fail(e);
    }
    this.schedule();
  }

  /** Loads the lines this pet brings, then starts the walking and talking again. */
  private async loadPetLines(item: CatalogItem) {
    if (!this.feature('talk')) return this.schedule();
    try {
      await this.talker.loadPet(item.lines);
    } catch (e) {
      this.fail(e);
    }
    this.schedule();
  }

  private schedule() {
    if (!this.live) return;
    this.talker.schedule();
    this.walker.schedule();
  }

  /** Brings the page up to date with the settings, the pet list and the attributes. */
  private render(listChanged = false) {
    this.tilesStale ||= listChanged;
    const settings = this.settings;
    const item = this.chosen;
    if (item && this.talker.setOwn(getOwnLines(item.id))) this.talker.schedule();
    if (!item || this.hiddenHere) return this.clear();
    if (settings.away && !this.isInline) {
      this.clear();
      this.back = h(
        'button',
        { class: 'btn back', type: 'button', part: 'back', onclick: () => this.show() },
        `Show ${item.name}`,
      );
      this.root.append(this.back);
      return;
    }
    // a change of place or size leaves an open search as it is
    if (!this.searchOn) this.closeSearch();
    this.back?.remove();
    this.back = undefined;
    void this.usePet(item, settings);
  }

  /** Takes the companion off the page and stops everything it was doing. */
  private clear() {
    this.petToken++;
    this.closePanel();
    this.closeChat();
    this.walker.cancel();
    this.talker.cancel();
    clearTimeout(this.actTimer);
    clearTimeout(this.lookTimer);
    this.back?.remove();
    this.back = undefined;
    this.box.remove();
    this.player?.destroy();
    this.player = this.current = undefined;
  }

  private async usePet(item: CatalogItem, settings: Settings) {
    const token = ++this.petToken;
    let pet: Pet;
    try {
      pet = await item.load();
    } catch (e) {
      return this.fail(e);
    }
    if (token !== this.petToken) return;
    const width = SIZES[settings.size];
    const changed = pet.sheet !== this.current?.sheet;
    this.current = pet;
    if (!this.player) {
      this.player = new PetPlayer(this.sprite, pet, { width, onDone: () => this.player?.setState('idle') });
    } else if (changed) this.player.setPet(pet);
    if (this.sprite.style.width !== `${width}px`) this.player.setWidth(width);
    this.mount(pet.name);
    this.place();
    if (changed) {
      this.talker.hush();
      this.emit('buddy-change', { pet });
      void this.loadPetLines(item);
    } else this.walker.schedule();
    // rebuilt only now, so the menu matches the new pet and its size
    if (this.panel) this.openPanel();
  }

  /** Adds the pet and, when it floats, its settings button. */
  private mount(name: string) {
    this.button.setAttribute('aria-label', this.isInline ? name : `${name}, your page buddy. Arrow keys move it.`);
    if (!this.box.isConnected) {
      this.box.replaceChildren(this.button);
      this.root.append(this.box);
    }
    if (this.isInline) {
      this.dock?.remove();
      return;
    }
    this.dock ??= this.buildDock();
    this.syncLabels();
    this.syncTools();
    if (this.dock.parentNode !== this.box) this.box.append(this.dock);
  }

  /** The row of tools under the pet: search, settings and a link to the pet lab. */
  private buildDock() {
    return h(
      'div',
      { class: 'dock', part: 'dock', role: 'region', 'aria-label': 'Buddy tools' },
      dockTool('button', 'search', () => this.openSearch()),
      dockTool('button', 'chat', () => this.toggleChat()),
      dockTool('button', 'settings', () => this.toggleMenu()),
      dockTool('a', 'lab'),
    );
  }

  /** Brings the words on the dock buttons up to date with the label attributes. */
  private syncLabels() {
    for (const name of TOOL_NAMES) {
      const button = this.dock?.querySelector<HTMLElement>(`[data-key="${name}"]`);
      if (button) labelTool(button, name, this.getAttribute(`${name}-label`));
    }
  }

  /** Shows only the dock buttons the site offers, and no dock at all when there are none. */
  private syncTools() {
    const dock = this.dock;
    if (!dock) return;
    const labUrl = this.labLink;
    const offered = { search: this.searchOn, chat: this.chatOn, settings: this.settingsOffered, lab: !!labUrl };
    for (const [key, on] of Object.entries(offered)) {
      const button = dock.querySelector<HTMLElement>(`[data-key="${key}"]`);
      if (button) button.hidden = !on;
    }
    const link = dock.querySelector('a');
    if (labUrl) link?.setAttribute('href', labUrl);
    else link?.removeAttribute('href');
    dock.hidden = !Object.values(offered).some(Boolean);
    if (!this.chatOn) this.closeChat();
    else this.placeChat();
  }

  /** The `lab-url` link, only when it is a web address or a path on this site. */
  private get labLink() {
    const labUrl = this.getAttribute('lab-url');
    return labUrl && safeHref(labUrl) ? labUrl : null;
  }

  /** Whether the menu would hold anything: a control, a setting the site added, or the lab link. */
  private get settingsOffered() {
    return (
      MENU_FEATURES.some((name) => this.feature(name) && (name !== 'chat' || !!this.chatUrl)) ||
      listSettings().length > 0 ||
      !!this.labLink
    );
  }

  private toggleMenu() {
    if (!this.settingsOffered) return;
    if (this.panel) this.closePanel();
    else this.openPanel();
  }

  private syncDock() {
    this.dock?.querySelector('[data-key="settings"]')?.setAttribute('aria-expanded', String(!!this.panel));
  }

  private openSearch() {
    if (this.palette) return;
    this.closePanel();
    this.closeChat();
    this.talker.hush();
    this.walker.stop();
    const palette = (this.palette = searchPalette({
      close: () => this.closeSearch(true),
      // the pet looks through its magnifier while the search is open, and is sorry when nothing matches
      onResults: (found, typed) =>
        typed && !found && !this.chatOn ? this.play('failed', 1400) : this.play('review', 120_000),
      ask: this.chatOn ? { name: this.petName, run: (query) => void this.openChat(questionFor(query)) } : undefined,
      go: (path) => {
        const navigate = new CustomEvent('buddy-navigate', {
          detail: { path },
          bubbles: true,
          composed: true,
          cancelable: true,
        });
        if (this.dispatchEvent(navigate)) location.assign(path);
      },
    }));
    this.root.append(palette.element);
    this.box.classList.add('searching');
    this.placeSearch();
    this.play('review', 120_000);
    void this.fillSearch();
    palette.focus();
  }

  private toggleChat() {
    if (this.chatWindow) this.closeChat(true);
    else void this.openChat();
  }

  /** The chat code loads the first time it is opened, so a site that never chats never fetches it. */
  private async openChat(ask?: string) {
    const url = this.chatUrl;
    if (this.chatWindow || !url || !this.chatOn) return;
    let code;
    try {
      code = await Promise.all([import('./chat'), import('../core/chat')]);
    } catch (e) {
      // the file may be gone after the site was updated
      this.play('failed');
      return this.fail(e);
    }
    // the page may have moved on while the code loaded
    if (this.chatWindow || !this.isConnected || !this.chatOn) return;
    const [{ chatPanel }, { sendChat, chatTexts }] = code;
    this.closePanel();
    this.closeSearch();
    this.talker.hush();
    this.walker.stop();
    const chat = (this.chatWindow = chatPanel({
      view: this.settings.chatView,
      onView: (chatView) => saveSettings({ chatView }),
      name: this.petName,
      ...chatTexts(this.getAttribute('chat-greeting'), this.getAttribute('chat-suggestions')),
      react: (state, ms) => this.play(state, ms),
      // the page may give another address while the chat is open
      send: (messages, onText, signal) => sendChat(this.chatUrl ?? url, messages, onText, signal),
      close: () => this.closeChat(true),
    }));
    this.root.append(chat.element);
    this.placeChat();
    this.dock?.querySelector('[data-key="chat"]')?.setAttribute('aria-expanded', 'true');
    if (ask) void chat.ask(ask);
    else chat.focus();
  }

  /** Keeps a docked chat next to the buddy, and in the view the visitor or the site chose. */
  private placeChat() {
    this.chatWindow?.setView(this.settings.chatView);
    // the compact chat takes the dock's place
    this.box.classList.toggle('chatting', !!this.chatWindow && this.settings.chatView === 'docked');
    this.chatWindow?.place(this.button.getBoundingClientRect());
  }

  /** Keeps the open search next to the buddy. */
  private placeSearch() {
    this.palette?.place(this.button.getBoundingClientRect());
  }

  /** Escape closes the open chat or search wherever the focus is, unless the page uses the key itself. */
  private escape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || isForPage(e, this)) return;
    // the keyboard only moves to the dock when nothing on the page has it
    const { activeElement } = document;
    const refocus = !activeElement || activeElement === document.body || this.matches(':focus-within');
    if (this.chatWindow) this.closeChat(refocus);
    else if (this.palette) this.closeSearch(refocus);
  }

  private closeChat(refocus = false) {
    const chat = this.chatWindow;
    if (!chat) return;
    chat.destroy();
    chat.element.remove();
    this.chatWindow = undefined;
    this.box.classList.remove('chatting');
    this.play('idle');
    const button = this.dock?.querySelector<HTMLElement>('[data-key="chat"]');
    button?.setAttribute('aria-expanded', 'false');
    if (refocus) button?.focus();
    this.walker.schedule();
  }

  /** Gives the open search the site's pages and the visitor's own entries. */
  private async fillSearch() {
    const palette = this.palette;
    if (!palette) return;
    palette.setEntries(mergeEntries([], getSearchEntries()));
    const [pages, site] = await Promise.all([findPages(this.getAttribute('sitemap')), this.siteIndex()]);
    if (this.palette === palette) palette.setEntries(mergeEntries(pages, site, getSearchEntries()));
  }

  private closeSearch(refocus = false) {
    if (!this.palette) return;
    this.palette.element.remove();
    this.palette = undefined;
    this.box.classList.remove('searching');
    this.play('idle');
    if (refocus) this.dock?.querySelector<HTMLElement>('[data-key="search"]')?.focus();
    this.walker.schedule();
  }

  /** Keeps the pet where the visitor left it, pulled back on screen if the window shrank. */
  private place(x = this.settings.x, y = this.settings.y) {
    if (this.isInline) {
      this.box.style.transform = '';
      this.position = { x: 0, y: 0 };
      this.placeSearch();
      return this.placeChat();
    }
    const gap = parseFloat(getComputedStyle(this.box).right) || 0;
    const view = document.documentElement;
    const clamp = (v: number, room: number) => Math.round(Math.min(gap, Math.max(Math.min(0, -room), v)));
    this.position = {
      x: clamp(x, view.clientWidth - this.box.offsetWidth - gap),
      y: clamp(y, view.clientHeight - this.box.offsetHeight - gap),
    };
    this.box.style.transform = `translate(${this.position.x}px, ${this.position.y}px)`;
    this.placeSearch();
    this.placeChat();
  }

  private bindPet() {
    return bindGestures(this.button, {
      movable: () => !this.isInline,
      position: () => this.position,
      move: (x, y) => this.place(x, y),
      grab: () => this.walker.stop(),
      dragStart: () => {
        this.closePanel();
        this.talker.hush();
      },
      animate: (state) => {
        if (this.player?.state !== state) this.player?.setState(state);
      },
      save: () => saveSettings(this.position),
      home: () => saveSettings({ x: 0, y: 0 }),
      click: () => {
        if (!this.current) return;
        this.play('jump');
        this.emit('buddy-click', { pet: this.current });
      },
      hover: (inside) => {
        const from: PetState = inside ? 'idle' : 'wave';
        if (this.player?.state === from && !this.walker.walking) this.player.setState(inside ? 'wave' : 'idle');
      },
    });
  }

  private openPanel() {
    const pet = this.current;
    if (!pet) return;
    this.closeSearch();
    this.closeChat();
    this.talker.hush();
    this.walker.stop();
    const opening = !this.panel;
    // a fresh menu starts on the page that holds the chosen pet
    if (opening) {
      this.page = Math.floor(
        Math.max(
          0,
          this.catalog.findIndex((item) => item.id === this.chosen?.id),
        ) / PETS_PER_PAGE,
      );
      this.tilesStale = true;
    }
    this.page = Math.min(this.page, petPages(this.catalog.length) - 1);
    const focused = (this.root.activeElement as HTMLElement | null)?.dataset.key;
    const reuse = !this.tilesStale && this.panel?.querySelector<HTMLElement>('.companions');
    this.tilesStale = false;
    const companions =
      this.feature('pets') && this.catalog.length > 1
        ? reuse ||
          petPicker(
            this.catalog,
            (item) => this.thumb(item, 44),
            this.page,
            (page) => {
              this.page = page;
              this.tilesStale = true;
              this.openPanel();
            },
          )
        : null;
    for (const tile of companions?.querySelectorAll('button.tile') ?? []) {
      tile.setAttribute('aria-pressed', String((tile as HTMLElement).dataset.id === this.chosen?.id));
    }
    const moving = !this.player?.reducedMotion;
    const panel = buildMenu({
      title: this.chosen?.name ?? pet.name,
      portrait: this.chosen ? this.thumb(this.chosen, 40) : null,
      companions,
      settings: this.settings,
      can: {
        size: this.feature('size'),
        wander: moving && this.feature('wander'),
        look: moving && this.feature('look') && pet.rowCount === ROWS_V2,
        talk: this.feature('talk') && this.talker.hasLines,
        search: this.feature('search'),
        chat: this.feature('chat') && !!this.chatUrl,
        corner: this.feature('corner'),
        hide: this.feature('hide'),
        upload: this.feature('upload'),
      },
      labUrl: this.labLink,
      onHide: () => this.hide(),
    });
    this.panel?.remove();
    this.root.append((this.panel = panel));
    this.syncDock();
    placeBeside(panel, this.box.getBoundingClientRect());
    if (!restoreFocus(panel, focused) && opening) panel.querySelector('button')?.focus();
  }

  private closePanel(refocus = false) {
    if (!this.panel) return;
    this.panel.remove();
    this.panel = undefined;
    this.syncDock();
    if (refocus) this.dock?.querySelector<HTMLElement>(`[data-key="settings"]`)?.focus();
    this.walker.schedule();
  }

  private checkPath() {
    if (location.pathname === this.path) return;
    this.path = location.pathname;
    this.closePanel();
    this.closeChat();
    this.talker.hush();
    this.render();
    this.schedule();
  }

  /** Turns the pet toward the cursor, then lets it settle when the cursor rests. */
  private follow(e: PointerEvent) {
    const player = this.player;
    if (!player || this.current?.rowCount !== ROWS_V2 || e.pointerType === 'touch' || this.gestures?.dragging) return;
    if (!this.settings.look || player.reducedMotion) return player.look(null);
    const r = this.sprite.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height * 0.4);
    player.look(lookDirection(dx, dy, r.width * 0.6));
    clearTimeout(this.lookTimer);
    this.lookTimer = setTimeout(() => player.look(null), 2500);
  }
}
