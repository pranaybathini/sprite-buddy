import { h, icon } from './dom';
import type { IconName } from './icons';
import { MOD_LABEL } from './shortcuts';

/** The dock buttons in order: their icon, and their words unless the site brings its own. */
const TOOLS = {
  search: { symbol: 'search', tip: 'Search', name: 'Search' },
  chat: { symbol: 'messageCircle', tip: 'Chat', name: 'Chat' },
  settings: { symbol: 'slidersHorizontal', tip: 'Settings', name: 'Settings' },
  lab: { symbol: 'pawPrint', tip: 'Pet Lab', name: 'Pet Lab, all settings' },
} satisfies Record<string, { symbol: IconName; tip: string; name: string }>;

export type ToolName = keyof typeof TOOLS;
export const TOOL_NAMES = Object.keys(TOOLS) as ToolName[];

/** The tooltip is one line, so a longer label would cover the page. */
const MAX_LABEL = 40;
/** How close to the edge of the screen a tooltip may come. */
const EDGE = 8;

/** One dock button. The site can style it as a part and put its own icon in the slot. */
export function dockTool(tag: 'button' | 'a', key: ToolName, run?: () => void) {
  return h(
    tag,
    {
      class: 'dockbtn',
      part: `tool tool-${key}`,
      type: tag === 'button' ? 'button' : null,
      'data-key': key,
      onclick: run,
    },
    // inert, because an icon is only a picture: a link in it must not take the click or the focus
    h('slot', { name: `icon-${key}`, inert: true }, icon(TOOLS[key].symbol, 16)),
  );
}

/** Gives a dock button the site's words as its tooltip and accessible name, or its own when there are none. */
export function labelTool(button: HTMLElement, key: ToolName, text: string | null) {
  const own = cleanLabel(text);
  const hint = key === 'search' ? ` (${MOD_LABEL}K)` : '';
  button.dataset.tip = (own || TOOLS[key].tip) + hint;
  button.setAttribute('aria-label', (own || TOOLS[key].name) + hint);
  // the built-in words are short enough to stay centred on their button
  const nudge = own ? () => keepTipInView(button) : null;
  button.onpointerenter = button.onfocus = nudge;
  if (!own) button.style.removeProperty('--_nudge');
}

function cleanLabel(text: string | null) {
  // line breaks and tabs turn into spaces first, so removing the other control characters joins no words
  const line = (text ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\p{Cc}/gu, '')
    .trim();
  // counted in whole characters, so an emoji is never cut in half
  return [...line].slice(0, MAX_LABEL).join('').trim();
}

/** Slides a tooltip sideways when it would run off the screen. The start of the text wins when it cannot fit. */
function keepTipInView(button: HTMLElement) {
  const { left, width } = button.getBoundingClientRect();
  const middle = left + width / 2;
  const half = (parseFloat(getComputedStyle(button, '::after').width) || 0) / 2;
  const furthest = document.documentElement.clientWidth - EDGE - half;
  const target = Math.max(EDGE + half, Math.min(middle, furthest));
  button.style.setProperty('--_nudge', `${Math.round(target - middle)}px`);
}
