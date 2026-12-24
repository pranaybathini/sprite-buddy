import { saveSettings, SIZES, type Settings } from '../core/settings';
import { h, icon } from './dom';
import type { IconName } from './icons';

const SIZE_NAMES = { S: 'Small', M: 'Medium', L: 'Large' } as const;

/** An on/off row. `data-key` lets focus be restored after the controls are rebuilt. */
export function toggle(key: string, label: string, on: boolean, change: () => void, symbol?: IconName) {
  return h(
    'button',
    { class: 'switch', type: 'button', role: 'switch', 'data-key': key, 'aria-checked': String(on), onclick: change },
    symbol && icon(symbol),
    h('span', {}, label),
  );
}

/** A button. `hint` shows the keyboard shortcut beside the label. */
export function action(key: string, label: string, run: () => void, hint?: string, symbol?: IconName) {
  return h(
    'button',
    { class: 'btn', type: 'button', 'data-key': key, onclick: run },
    symbol && icon(symbol, 15),
    label,
    hint && h('kbd', {}, hint),
  );
}

/** The S, M and L buttons. */
export function sizePicker(current: Settings['size']) {
  return h(
    'div',
    { class: 'row', role: 'group', 'aria-label': 'Size' },
    ...(Object.keys(SIZES) as Settings['size'][]).map((size) =>
      h(
        'button',
        {
          class: 'btn',
          type: 'button',
          'data-key': `size-${size}`,
          'aria-label': SIZE_NAMES[size],
          'aria-pressed': String(current === size),
          onclick: () => saveSettings({ size }),
        },
        size,
      ),
    ),
  );
}

/** Focuses the control with the same `data-key` as one that was replaced. */
export function restoreFocus(container: ParentNode, key: string | undefined) {
  if (!key) return false;
  const target = [...container.querySelectorAll<HTMLElement>('[data-key]')].find((el) => el.dataset.key === key);
  target?.focus();
  return !!target;
}

/**
 * Moves the keyboard to the next control in `container` and round again at its ends, so Tab stays in an
 * open dialog. It does every step itself, because Safari skips buttons unless the visitor changed a setting.
 */
export function keepTabInside(container: HTMLElement, event: KeyboardEvent) {
  const stops = [...container.querySelectorAll<HTMLElement>('a[href],button,input,[tabindex="0"]')].filter(
    (el) => !el.matches(':disabled'),
  );
  const at = stops.indexOf((container.getRootNode() as ShadowRoot).activeElement as HTMLElement);
  const next = event.shiftKey ? (at > 0 ? at - 1 : stops.length - 1) : (at + 1) % stops.length;
  event.preventDefault();
  stops[next]?.focus();
}
