import type { CatalogItem } from '../core/catalog';
import { linesFor, lookDirection, matchPath, parseLines, type Lines } from '../core/paths';
import { PetPlayer } from '../core/player';
import { onSettings, saveSettings, SIZES, type Settings } from '../core/settings';
import type { Pet, PetState } from '../core/types';
import { PET_STATES } from '../core/types';
import { adoptStyles, h, icon, idle } from './dom';
import { BuddyBase } from './shared';
import { THEME } from './theme';

const CSS = `${THEME}
:host{position:fixed;inset:0;z-index:var(--buddy-z,2147483000);pointer-events:none;--_tile:72px;--_gap:var(--buddy-offset,16px)}
:host([inline]){position:relative;inset:auto;display:inline-block;z-index:auto}
.buddy{position:absolute;right:var(--_gap);bottom:calc(var(--_gap) + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;pointer-events:auto}
:host([inline]) .buddy{position:relative;right:auto;bottom:auto}
.pet{display:block;border-radius:var(--_radius);touch-action:none;cursor:grab;filter:drop-shadow(0 5px 5px rgb(15 17 40 / .22))}
.pet:active{cursor:grabbing}
:host([inline]) .pet{cursor:pointer;touch-action:auto}
.tool{position:absolute;right:-6px;bottom:-4px;display:grid;place-items:center;width:30px;height:30px;border-radius:999px;border:1px solid var(--_border);background:var(--_bg);box-shadow:0 3px 10px rgb(15 17 40 / .18);opacity:0;transition:opacity .15s}
.buddy:hover .tool,.buddy:focus-within .tool,.tool[aria-expanded="true"]{opacity:1}
@media (hover:none){.tool{opacity:1;width:36px;height:36px}}
.bubble{position:absolute;bottom:calc(100% + 10px);right:0;width:max-content;max-width:min(230px,calc(100vw - 32px));padding:10px 34px 10px 14px;border:1px solid var(--_border);border-radius:var(--_radius);background:var(--_bg);box-shadow:0 8px 24px rgb(15 17 40 / .16);font-size:13px;overflow-wrap:anywhere;animation:pop .22s cubic-bezier(.16,1,.3,1)}
.bubble.left{right:auto;left:0}
.bubble.below{bottom:auto;top:calc(100% + 10px)}
.bubble button{position:absolute;top:5px;right:5px;display:grid;place-items:center;width:26px;height:26px;border-radius:999px;color:var(--_muted)}
.bubble button:hover{background:var(--_surface);color:var(--_fg)}
.panel{position:fixed;width:min(288px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain;padding:14px;border:1px solid var(--_border);border-radius:calc(var(--_radius) + 4px);background:var(--_bg);box-shadow:0 18px 44px rgb(15 17 40 / .26);pointer-events:auto;scrollbar-width:thin;animation:pop .18s cubic-bezier(.16,1,.3,1)}
.panel h2{margin:0 0 10px;font-size:15px}
.panel .tiles{max-height:208px;overflow:auto;padding:4px;margin:-4px}
.panel .group{margin-top:12px}
.panel .between{display:flex;justify-content:space-between;align-items:center;gap:12px}
.panel .between .btn{min-width:38px;padding:0}
.back{position:absolute;right:0;bottom:calc(24px + env(safe-area-inset-bottom,0px));pointer-events:auto;border-radius:999px 0 0 999px;border-right:0;box-shadow:0 6px 18px rgb(15 17 40 / .18)}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
`;

const DRAG_SLOP = 5;
const SIZE_NAMES = { S: 'Small', M: 'Medium', L: 'Large' } as const;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * <sprite-buddy> a companion that sits in the corner of the page. It can be dragged, moved with
 * the arrow keys, hidden and customised by the visitor. `inline` places it in the page flow.
 *
 * Attributes: pets, pet, size (S M L), wander, lines, lab-url, hide-on, inline, theme.
 * Events: buddy-click, buddy-change, buddy-error.
 */
export class SpriteBuddyElement extends BuddyBase {
  static observedAttributes = ['pets', 'pet', 'size', 'wander', 'lines', 'lab-url', 'hide-on', 'inline'];

  private root = this.shadowRoot ?? this.attachShadow?.({ mode: 'open' });
  private box = h('div', { class: 'buddy', part: 'buddy' });
  private sprite = h('span', { part: 'sprite' });
  private button = h('button', { class: 'pet', type: 'button', part: 'pet' }, this.sprite);
  private bubble?: HTMLElement;
  private panel?: HTMLElement;
  private tool?: HTMLButtonElement;
  private back?: HTMLButtonElement;
  private player?: PetPlayer;
  private current?: Pet;
  private abort?: AbortController;
  private speech: Lines = {};
  private petToken = 0;
  private tilesStale = true;
  private styled = false;
  private timers: Record<string, ReturnType<typeof setTimeout> | undefined> = {};
  private frame = 0;
  private walking = false;
  private dragging = false;
  private suppressClick = false;
  private path = '';

  connectedCallback() {
    if (!this.styled) {
      adoptStyles(this.root, CSS);
      this.bindPet();
      this.styled = true;
    }
    this.abort = new AbortController();
    const { signal } = this.abort;
    window.addEventListener('resize', () => this.place(), { signal });
    window.addEventListener('pointermove', (e) => this.follow(e), { signal, passive: true });
    window.addEventListener('pointerdown', (e) => !e.composedPath().includes(this) && this.closePanel(), { signal });
    document.addEventListener('visibilitychange', () => this.schedule(), { signal });
    const stopSettings = onSettings(() => this.render());
    signal.addEventListener('abort', stopSettings);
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
    this.closePanel();
    this.stopTimers();
    this.bubble?.remove();
    this.player?.destroy();
    this.player = this.current = this.bubble = undefined;
    this.petToken++;
  }

  attributeChangedCallback(name: string, before: string | null, after: string | null) {
    if (!this.abort || this.abort.signal.aborted || before === after) return;
    if (name === 'pets') this.watchCatalog(() => this.render(true));
    else if (name === 'lines') void this.loadLines();
    else this.render();
  }

  private get live() {
    return !!this.abort && !this.abort.signal.aborted;
  }

  /** Plays an animation, then returns to idle. `idle` stops the current one. */
  play(state: PetState, ms = 2400) {
    if (!this.player || !PET_STATES.includes(state)) return;
    this.stopWalk();
    clearTimeout(this.timers.act);
    this.player.setState(state);
    if (state !== 'idle') this.timers.act = setTimeout(() => this.player?.setState('idle'), state === 'jump' ? 900 : ms);
    this.scheduleWander();
  }

  /** Shows a speech bubble. */
  say(message: string, ms = 9000) {
    if (!this.current || this.settings.away || this.panel) return;
    this.hush();
    const bubble = h(
      'div',
      { class: 'bubble', part: 'bubble', role: 'status' },
      message,
      h('button', { type: 'button', 'aria-label': 'Dismiss message', onclick: () => this.hush() }, icon('close')),
    );
    const rect = this.box.getBoundingClientRect();
    bubble.classList.toggle('left', rect.left + rect.width / 2 < innerWidth / 2);
    bubble.classList.toggle('below', rect.top < 130);
    this.box.append((this.bubble = bubble));
    this.timers.hush = setTimeout(() => this.hush(), ms);
  }

  /** Hides the pet. The visitor can bring it back from the tab at the edge of the screen. */
  hide() {
    this.closePanel();
    saveSettings({ away: true });
  }

  show() {
    saveSettings({ away: false });
  }

  private get floatless() {
    return this.hasAttribute('inline');
  }

  private get hiddenHere() {
    return (this.getAttribute('hide-on') ?? '').split(',').some((p) => p.trim() && matchPath(p, location.pathname));
  }

  private hush() {
    clearTimeout(this.timers.hush);
    this.bubble?.remove();
    this.bubble = undefined;
  }

  private stopTimers() {
    this.stopWalk();
    for (const t of Object.values(this.timers)) clearTimeout(t);
    this.timers = {};
  }

  private async loadLines() {
    const url = this.getAttribute('lines');
    this.speech = {};
    if (url) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Could not fetch ${url} (${res.status}).`);
        const speech = parseLines(await res.json());
        if (url !== this.getAttribute('lines')) return;
        this.speech = speech;
      } catch (e) {
        this.fail(e);
      }
    }
    this.schedule();
  }

  /** Brings the page up to date with the settings, the pet list and the attributes. */
  private render(listChanged = false) {
    this.tilesStale ||= listChanged;
    const settings = this.settings;
    const item = this.chosen;
    if (!item || this.hiddenHere) return this.clear();
    if (settings.away && !this.floatless) {
      this.clear();
      this.back = h('button', { class: 'btn back', type: 'button', part: 'back', onclick: () => this.show() }, `Show ${item.name}`);
      this.root.append(this.back);
      return;
    }
    this.back?.remove();
    this.back = undefined;
    void this.usePet(item, settings);
  }

  private clear() {
    this.petToken++;
    this.stopTimers();
    this.closePanel();
    this.hush();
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
    if (!this.player) this.player = new PetPlayer(this.sprite, pet, { width, onDone: () => this.player?.setState('idle') });
    else if (changed) this.player.setPet(pet);
    if (this.sprite.style.width !== `${width}px`) this.player.setWidth(width);
    this.button.setAttribute('aria-label', this.floatless ? pet.name : `${pet.name}, your page buddy. Arrow keys move it.`);
    if (!this.box.isConnected) {
      this.box.replaceChildren(this.button);
      this.root.append(this.box);
    }
    if (!this.floatless && !this.tool) {
      this.tool = h('button', { class: 'tool', type: 'button', part: 'tool', 'aria-expanded': 'false', onclick: () => (this.panel ? this.closePanel() : this.openPanel()) }, icon('gear'));
      this.box.append(this.tool);
    } else if (this.floatless) {
      this.tool?.remove();
      this.tool = undefined;
    } else if (this.tool && !this.tool.isConnected) this.box.append(this.tool);
    this.tool?.setAttribute('aria-label', `${pet.name} settings`);
    this.place();
    if (changed) {
      this.hush();
      this.emit('buddy-change', { pet });
      this.schedule();
    } else this.scheduleWander();
    // rebuilt only now, so the menu matches the new pet and its size
    if (this.panel) this.openPanel();
  }

  /** Keeps the pet where the visitor left it, pulled back on screen if the window shrank. */
  private place(x = this.settings.x, y = this.settings.y) {
    if (this.floatless) {
      this.box.style.transform = '';
      return { x: 0, y: 0 };
    }
    const gap = parseFloat(getComputedStyle(this.box).right) || 0;
    const clamp = (v: number, room: number) => Math.round(Math.min(gap, Math.max(Math.min(0, -room), v)));
    const next = {
      x: clamp(x, document.documentElement.clientWidth - this.box.offsetWidth - gap),
      y: clamp(y, document.documentElement.clientHeight - this.box.offsetHeight - gap),
    };
    this.box.style.transform = `translate(${next.x}px, ${next.y}px)`;
    this.position = next;
    return next;
  }

  private position = { x: 0, y: 0 };

  private bindPet() {
    const b = this.button;
    let start: { px: number; py: number; x: number; y: number; lastX: number } | null = null;
    b.addEventListener('pointerdown', (e) => {
      this.suppressClick = false;
      if (this.floatless || e.button !== 0) return;
      this.stopWalk();
      start = { px: e.clientX, py: e.clientY, lastX: e.clientX, ...this.position };
      b.setPointerCapture?.(e.pointerId);
    });
    b.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.px;
      const dy = e.clientY - start.py;
      if (!this.dragging && Math.hypot(dx, dy) < DRAG_SLOP) return;
      if (!this.dragging) {
        this.dragging = this.suppressClick = true;
        this.closePanel();
        this.hush();
      }
      this.place(start.x + dx, start.y + dy);
      const step = e.clientX - start.lastX;
      const running: PetState = step > 0 ? 'runRight' : 'runLeft';
      if (Math.abs(step) > 1 && this.player?.state !== running) this.player?.setState(running);
      start.lastX = e.clientX;
    });
    const drop = () => {
      if (this.dragging) {
        this.player?.setState('idle');
        saveSettings(this.position);
      }
      start = null;
      this.dragging = false;
    };
    b.addEventListener('pointerup', drop);
    b.addEventListener('pointercancel', drop);
    b.addEventListener('click', () => {
      if (this.suppressClick) return void (this.suppressClick = false);
      if (!this.current) return;
      this.play('jump');
      this.emit('buddy-click', { pet: this.current });
    });
    b.addEventListener('pointerenter', () => this.player?.state === 'idle' && !this.walking && this.player.setState('wave'));
    b.addEventListener('pointerleave', () => !this.dragging && this.player?.state === 'wave' && this.player.setState('idle'));
    b.addEventListener('keydown', (e) => {
      if (this.floatless) return;
      const step = e.shiftKey ? 64 : 16;
      const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const move = moves[e.key];
      if (!move && e.key !== 'Home') return;
      e.preventDefault();
      this.stopWalk();
      saveSettings(move ? this.place(this.position.x + move[0], this.position.y + move[1]) : { x: 0, y: 0 });
    });
    this.box.addEventListener('keydown', (e) => e.key === 'Escape' && this.hush());
  }

  private openPanel() {
    const pet = this.current;
    if (!pet) return;
    this.hush();
    this.stopWalk();
    const settings = this.settings;
    const focused = (this.root.activeElement as HTMLElement | null)?.dataset.key;
    const toggle = (key: 'wander' | 'talk' | 'look', label: string) =>
      h('button', { class: 'switch', type: 'button', role: 'switch', 'data-key': key, 'aria-checked': String(settings[key]), onclick: () => saveSettings({ [key]: !this.settings[key] }) }, label);
    const act = (label: string, run: () => void, key: string) => h('button', { class: 'btn', type: 'button', 'data-key': key, onclick: run }, label);
    const oldTiles = !this.tilesStale && this.panel?.querySelector('.tiles');
    this.tilesStale = false;
    const tiles =
      oldTiles ||
      h(
        'div',
        { class: 'tiles', role: 'group', 'aria-label': 'Choose a pet' },
        ...this.catalog.map((item) =>
          h('button', { class: 'tile', type: 'button', 'data-id': item.id, 'data-key': `pet-${item.id}`, onclick: () => saveSettings({ pet: item.id }) }, this.thumb(item, 44), h('span', { class: 'name' }, item.name)),
        ),
      );
    for (const t of tiles.querySelectorAll('button')) t.setAttribute('aria-pressed', String(t.dataset.id === this.chosen?.id));
    const lab = this.getAttribute('lab-url');
    const panel = h(
      'div',
      { class: 'panel', part: 'panel', role: 'dialog', 'aria-label': 'Buddy settings', onkeydown: (e: KeyboardEvent) => e.key === 'Escape' && this.closePanel(true) },
      h('h2', {}, this.chosen?.name ?? pet.name),
      tiles,
      h(
        'div',
        { class: 'group between' },
        h('span', {}, 'Size'),
        h(
          'div',
          { class: 'row', role: 'group', 'aria-label': 'Size' },
          ...(Object.keys(SIZES) as Settings['size'][]).map((s) =>
            h('button', { class: 'btn', type: 'button', 'data-key': `size-${s}`, 'aria-label': SIZE_NAMES[s], 'aria-pressed': String(settings.size === s), onclick: () => saveSettings({ size: s }) }, s),
          ),
        ),
      ),
      h(
        'div',
        { class: 'group' },
        !this.player?.reducedMotion && toggle('wander', 'Wander around'),
        !this.player?.reducedMotion && pet.rowCount > 9 && toggle('look', 'Watch the cursor'),
        Object.keys(this.speech).length > 0 && toggle('talk', 'Speech bubbles'),
      ),
      h(
        'div',
        { class: 'group row' },
        act('Back to corner', () => saveSettings({ x: 0, y: 0 }), 'corner'),
        act(`Hide`, () => this.hide(), 'hide'),
        lab && h('a', { class: 'btn primary', href: lab }, 'All settings'),
      ),
    );
    const opening = !this.panel;
    this.panel?.remove();
    this.root.append((this.panel = panel));
    this.tool?.setAttribute('aria-expanded', 'true');
    // beside the pet, on whichever side has room
    const anchor = this.box.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: ph } = panel;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const left = anchor.left >= w + 16 ? anchor.left - w - 8 : anchor.right + 8;
    panel.style.left = `${Math.max(8, Math.min(vw - w - 8, left))}px`;
    panel.style.top = `${Math.max(8, Math.min(vh - ph - 8, anchor.bottom - ph))}px`;
    const target = focused && panel.querySelector<HTMLElement>(`[data-key="${CSS_ESCAPE(focused)}"]`);
    if (target) target.focus();
    else if (opening) panel.querySelector('button')?.focus();
  }

  private closePanel(refocus = false) {
    if (!this.panel) return;
    this.panel.remove();
    this.panel = undefined;
    this.tool?.setAttribute('aria-expanded', 'false');
    if (refocus) this.tool?.focus();
    this.scheduleWander();
  }

  private checkPath() {
    if (location.pathname === this.path) return;
    this.path = location.pathname;
    this.closePanel();
    this.hush();
    this.render();
    this.schedule();
  }

  private schedule() {
    this.scheduleTalk(1800);
    this.scheduleWander();
  }

  private scheduleTalk(delay: number, again = false) {
    clearTimeout(this.timers.talk);
    if (!this.live || !Object.keys(this.speech).length) return;
    this.timers.talk = setTimeout(() => {
      const page = linesFor(this.speech, location.pathname);
      const idleLines = this.speech.idle ?? [];
      const pool = again && idleLines.length && (Math.random() < 0.6 || !page.length) ? idleLines : page;
      if (pool.length && this.settings.talk && !document.hidden && !this.dragging && this.current && !this.panel) {
        this.say(pool[Math.floor(Math.random() * pool.length)]);
        if (!this.walking) this.play('wave', 1500);
      }
      this.scheduleTalk(between(35000, 70000), true);
    }, delay);
  }

  private scheduleWander() {
    clearTimeout(this.timers.wander);
    if (!this.live || this.floatless || !this.settings.wander || this.player?.reducedMotion || this.walking) return;
    this.timers.wander = setTimeout(() => this.walk(), between(5000, 12000));
  }

  private walk() {
    const busy = this.dragging || this.panel || this.bubble || document.hidden || this.player?.state !== 'idle' || this.box.matches(':hover') || this.root.activeElement;
    const room = document.documentElement.clientWidth - this.box.offsetWidth - 32;
    const from = this.position.x;
    const target = -Math.round(Math.random() * room);
    if (busy || !this.player || room < 60 || Math.abs(target - from) < 60) return this.scheduleWander();
    this.walking = true;
    this.player.setState(target > from ? 'runRight' : 'runLeft');
    const duration = Math.abs(target - from) * 7;
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now;
      const t = Math.min(1, (now - began) / duration);
      this.place(from + (target - from) * t, this.position.y);
      if (t < 1) this.frame = requestAnimationFrame(step);
      else this.stopWalk();
    };
    this.frame = requestAnimationFrame(step);
  }

  /** Ends a walk where the pet is now and plans the next one. */
  private stopWalk() {
    cancelAnimationFrame(this.frame);
    if (!this.walking) return;
    this.walking = false;
    this.player?.setState('idle');
    saveSettings(this.position);
    this.scheduleWander();
  }

  /** Turns the pet toward the cursor, then lets it settle when the cursor rests. */
  private follow(e: PointerEvent) {
    const player = this.player;
    if (!player || !this.current || this.current.rowCount < 11 || e.pointerType === 'touch' || this.dragging) return;
    if (!this.settings.look || player.reducedMotion) return player.look(null);
    const r = this.sprite.getBoundingClientRect();
    player.look(lookDirection(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height * 0.4), r.width * 0.6));
    clearTimeout(this.timers.look);
    this.timers.look = setTimeout(() => player.look(null), 2500);
  }
}

const CSS_ESCAPE = (value: string) => value.replace(/["\\]/g, '\\$&');
