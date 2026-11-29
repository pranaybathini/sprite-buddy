import { getSetting, listSettings, setSetting, type SettingDefinition } from '../core/extras';
import { toggle } from './controls';
import { h, icon } from './dom';
import { ICONS, type IconName } from './icons';

const symbolOf = (def: SettingDefinition) => (def.icon && def.icon in ICONS ? (def.icon as IconName) : undefined);

function choices(def: Extract<SettingDefinition, { type: 'choice' }>) {
  const current = getSetting(def.id);
  return h(
    'div',
    { class: 'row', role: 'group', 'aria-label': def.label },
    ...def.choices.map((c) =>
      h(
        'button',
        {
          class: 'btn',
          type: 'button',
          'data-key': `x-${def.id}-${c.value}`,
          'aria-pressed': String(current === c.value),
          onclick: () => setSetting(def.id, c.value),
        },
        c.label,
      ),
    ),
  );
}

/**
 * One row for each setting the site added with `defineSetting`. The menu and the lab lay a row out
 * differently, so the caller says which: `size` is the lab's row, `between` the menu's.
 */
export function extraRows(layout: 'size' | 'between'): HTMLElement[] {
  return listSettings().map((def) => {
    const symbol = symbolOf(def);
    if (def.type === 'toggle')
      return toggle(
        `x-${def.id}`,
        def.label,
        getSetting(def.id) === true,
        () => setSetting(def.id, getSetting(def.id) !== true),
        symbol,
      );
    return h('div', { class: layout }, symbol && icon(symbol), h('span', {}, def.label), choices(def));
  });
}
