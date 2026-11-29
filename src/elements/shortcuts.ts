/** The modifier key as the visitor knows it: Option on a Mac, Alt elsewhere. */
export const ALT_LABEL =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '\u2325' : 'Alt';

/** True while the visitor is typing, so a shortcut never steals a letter from a text field. */
export function isTyping(event: Event) {
  const target = event.composedPath()[0];
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

/** `home` for Alt+C, `toggle` for Alt+H. The physical key is used because Option types another character on a Mac. */
export function shortcutFor(event: KeyboardEvent): 'home' | 'toggle' | null {
  if (!event.altKey || event.metaKey || event.ctrlKey || isTyping(event)) return null;
  return event.code === 'KeyC' ? 'home' : event.code === 'KeyH' ? 'toggle' : null;
}
