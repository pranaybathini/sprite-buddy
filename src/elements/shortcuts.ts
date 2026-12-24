/** The modifier key as the visitor knows it: Option on a Mac, Alt elsewhere. */
export const ALT_LABEL =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '\u2325' : 'Alt';

/** Ctrl, or Cmd on a Mac, as the visitor knows it. */
export const MOD_LABEL =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '\u2318' : 'Ctrl ';

/** True while the visitor is typing, so a shortcut never steals a letter from a text field. */
export function isTyping(event: Event) {
  const target = event.composedPath()[0];
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

/** True when a key belongs to the page and not to `own`: the visitor is typing in it or has one of its dialogs open. */
export function isForPage(event: Event, own: Element) {
  const path = event.composedPath();
  if (path.includes(own)) return false;
  return isTyping(event) || path.some((node) => node instanceof HTMLDialogElement && node.open);
}

/** `home` for Alt+C, `toggle` for Alt+H. The physical key is used because Option types another character on a Mac. */
export function shortcutFor(event: KeyboardEvent): 'home' | 'toggle' | null {
  if (!event.altKey || event.metaKey || event.ctrlKey || isTyping(event)) return null;
  return event.code === 'KeyC' ? 'home' : event.code === 'KeyH' ? 'toggle' : null;
}

/** Ctrl or Cmd and K, which opens the page search. The physical key is used so other layouts work. */
export function isSearchShortcut(event: KeyboardEvent) {
  return (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.code === 'KeyK';
}
