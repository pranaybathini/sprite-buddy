import type { CatalogItem } from '../core/catalog';
import { saveSettings, type Settings } from '../core/settings';
import { action, sizePicker, toggle } from './controls';
import { h } from './dom';
import { extraRows } from './extras';
import type { IconName } from './icons';
import { ALT_LABEL } from './shortcuts';

/** `pets` is the pet picker alone, `settings` is everything else. */
export type MenuMode = 'settings' | 'pets';

export interface MenuModel {
  mode: MenuMode;
  title: string;
  /** The pet picker, passed in so it can be reused while the list is unchanged. */
  tiles: HTMLElement;
  settings: Settings;
  /** Which behaviour switches make sense for this pet, page and visitor. */
  can: {
    size: boolean;
    wander: boolean;
    look: boolean;
    talk: boolean;
    search: boolean;
    corner: boolean;
    hide: boolean;
  };
  labUrl: string | null;
  onHide: () => void;
}

export function petTiles(items: CatalogItem[], thumb: (item: CatalogItem) => HTMLElement) {
  return h(
    'div',
    { class: 'tiles', role: 'group', 'aria-label': 'Choose a pet' },
    ...items.map((item) =>
      h(
        'button',
        {
          class: 'tile',
          type: 'button',
          'data-id': item.id,
          'data-key': `pet-${item.id}`,
          onclick: () => saveSettings({ pet: item.id }),
        },
        thumb(item),
        h('span', { class: 'name' }, item.name),
      ),
    ),
  );
}

/** True for a web address or a path on this site, so a `javascript:` link from a page's data is never shown. */
export function safeHref(href: string) {
  try {
    const { protocol } = new URL(href, 'https://site.invalid');
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

/** The quick menu that opens beside the companion: the pet picker, or the settings. */
export function buildMenu({ mode, title, tiles, settings, can, labUrl, onHide }: MenuModel) {
  const behaviour = (key: 'wander' | 'look' | 'talk' | 'search', label: string, symbol: IconName) =>
    can[key] && toggle(key, label, settings[key], () => saveSettings({ [key]: !settings[key] }), symbol);
  const more = labUrl && safeHref(labUrl) && h('a', { class: 'btn primary', href: labUrl }, 'All settings');
  const label = mode === 'pets' ? 'Choose a pet' : 'Buddy settings';
  if (mode === 'pets') {
    return h(
      'div',
      { class: 'panel', part: 'panel', role: 'dialog', 'aria-label': label },
      h('h2', {}, title),
      tiles,
      more && h('div', { class: 'group row' }, more),
    );
  }
  const switches = [
    behaviour('wander', 'Wander around', 'footprints'),
    behaviour('look', 'Watch the cursor', 'mousePointer2'),
    behaviour('talk', 'Speech bubbles', 'messageCircle'),
    behaviour('search', 'Page search', 'search'),
    ...extraRows('between'),
  ].filter((row) => row);
  const buttons = [
    can.corner &&
      action('corner', 'Back to corner', () => saveSettings({ x: 0, y: 0 }), `${ALT_LABEL} C`, 'locateFixed'),
    can.hide && action('hide', 'Hide', onHide, `${ALT_LABEL} H`, 'eyeOff'),
    more,
  ].filter((button) => button);
  return h(
    'div',
    { class: 'panel', part: 'panel', role: 'dialog', 'aria-label': label },
    h('h2', {}, title),
    can.size && h('div', { class: 'group between' }, h('span', {}, 'Size'), sizePicker(settings.size)),
    switches.length > 0 && h('div', { class: 'group' }, ...switches),
    buttons.length > 0 && h('div', { class: 'group row' }, ...buttons),
  );
}

/** Puts the menu beside the pet, on whichever side has room, and keeps it on screen. */
export function placeBeside(panel: HTMLElement, anchor: DOMRect) {
  const margin = 8;
  const { offsetWidth: width, offsetHeight: height } = panel;
  const view = document.documentElement;
  const within = (v: number, room: number) => Math.max(margin, Math.min(room - margin, v));
  const left = anchor.left >= width + margin * 2 ? anchor.left - width - margin : anchor.right + margin;
  panel.style.left = `${within(left, view.clientWidth - width)}px`;
  panel.style.top = `${within(anchor.bottom - height, view.clientHeight - height)}px`;
}
