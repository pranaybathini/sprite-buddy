import type { CatalogItem } from '../core/catalog';
import { saveSettings, type Settings } from '../core/settings';
import { action, sizePicker, toggle } from './controls';
import { h, icon } from './dom';
import { extraRows } from './extras';
import type { IconName } from './icons';
import { ALT_LABEL } from './shortcuts';

/** How many pets one page of the picker shows: three across, two down. */
export const PETS_PER_PAGE = 6;

export interface MenuModel {
  title: string;
  /** A still of the chosen pet for the header. */
  portrait: HTMLElement | null;
  /** The pet picker, passed in so it can be reused while the list is unchanged. */
  companions: HTMLElement | null;
  settings: Settings;
  /** Which controls make sense for this pet, page and visitor. */
  can: {
    size: boolean;
    wander: boolean;
    look: boolean;
    talk: boolean;
    search: boolean;
    chat: boolean;
    corner: boolean;
    hide: boolean;
    upload: boolean;
  };
  labUrl: string | null;
  onHide: () => void;
}

function petTiles(items: CatalogItem[], thumb: (item: CatalogItem) => HTMLElement) {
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

/** The number of picker pages the pets need. */
export const petPages = (count: number) => Math.max(1, Math.ceil(count / PETS_PER_PAGE));

/** One page of the pet picker, with arrows when there is more than one page. */
export function petPicker(
  items: CatalogItem[],
  thumb: (item: CatalogItem) => HTMLElement,
  page: number,
  go: (page: number) => void,
) {
  const pages = petPages(items.length);
  const step = (key: string, label: string, symbol: IconName, to: number) =>
    h(
      'button',
      {
        class: 'btn step',
        type: 'button',
        'data-key': key,
        'aria-label': label,
        disabled: to < 0 || to >= pages,
        onclick: () => go(to),
      },
      icon(symbol, 16),
    );
  return h(
    'section',
    { class: 'companions' },
    h(
      'div',
      { class: 'head' },
      h('h3', {}, 'Companion'),
      pages > 1 &&
        h(
          'div',
          { class: 'pager' },
          step('pets-prev', 'Previous pets', 'chevronLeft', page - 1),
          h('span', {}, `${page + 1} / ${pages}`),
          step('pets-next', 'Next pets', 'chevronRight', page + 1),
        ),
    ),
    petTiles(items.slice(page * PETS_PER_PAGE, (page + 1) * PETS_PER_PAGE), thumb),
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

/** The menu that opens beside the companion: the pet, a link to the lab, the picker and the settings. */
export function buildMenu({ title, portrait, companions, settings, can, labUrl, onHide }: MenuModel) {
  const behaviour = (key: 'wander' | 'look' | 'talk' | 'search' | 'chat', label: string, symbol: IconName) =>
    can[key] && toggle(key, label, settings[key], () => saveSettings({ [key]: !settings[key] }), symbol);
  const lab =
    labUrl &&
    safeHref(labUrl) &&
    h(
      'a',
      { class: 'labrow', href: labUrl, 'data-key': 'lab' },
      icon('pawPrint', 18),
      h('span', {}, 'Pet Lab'),
      can.upload && h('small', {}, 'Add your own'),
    );
  const switches = [
    behaviour('talk', 'Speech bubbles', 'messageCircle'),
    behaviour('wander', 'Wander around', 'footprints'),
    behaviour('look', 'Watch the cursor', 'mousePointer2'),
    behaviour('search', 'Page search', 'search'),
    behaviour('chat', 'Chat', 'messageCircle'),
    ...extraRows('between'),
  ].filter((row) => row);
  const buttons = [
    can.corner &&
      action('corner', 'Back to the corner', () => saveSettings({ x: 0, y: 0 }), `${ALT_LABEL} C`, 'locateFixed'),
    can.hide && action('hide', `Hide ${title}`, onHide, `${ALT_LABEL} H`, 'eyeOff'),
  ].filter((button) => button);
  return h(
    'div',
    { class: 'panel', part: 'panel', role: 'dialog', 'aria-label': 'Buddy settings' },
    h('div', { class: 'hero' }, portrait, h('div', {}, h('strong', {}, title), h('span', {}, 'Your companion'))),
    lab,
    companions,
    can.size &&
      h(
        'section',
        {},
        h('h3', {}, 'Appearance'),
        h('div', { class: 'between' }, h('span', {}, 'Size'), sizePicker(settings.size)),
      ),
    switches.length > 0 && h('section', {}, h('h3', {}, 'Behaviour'), ...switches),
    buttons.length > 0 && h('div', { class: 'actions' }, ...buttons),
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
