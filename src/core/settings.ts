import { clearExtras, EXTRAS_EVENT, EXTRAS_KEY } from './extras';

/** What a visitor chose. Only changed values are saved, so the site's defaults still apply. */
export interface Settings {
  pet: string | null;
  size: 'S' | 'M' | 'L';
  wander: boolean;
  talk: boolean;
  look: boolean;
  /** The page search opened from the buddy's dock or with Ctrl or Cmd and K. */
  search: boolean;
  /** The chat opened from the buddy's dock, when the site gives it an endpoint. */
  chat: boolean;
  /** Whether the chat rests next to the buddy or opens over the page. */
  chatView: 'docked' | 'dialog';
  away: boolean;
  /** Offset from the bottom right corner in CSS pixels, zero or negative. */
  x: number;
  y: number;
}

export const SIZES: Record<Settings['size'], number> = { S: 80, M: 104, L: 136 };
export const DEFAULTS: Settings = {
  pet: null,
  size: 'M',
  wander: false,
  talk: true,
  look: true,
  search: true,
  chat: true,
  chatView: 'docked',
  away: false,
  x: 0,
  y: 0,
};
export const SETTINGS_KEY = 'sprite-buddy:settings';
export const SETTINGS_EVENT = 'sprite-buddy:settings';

/** Used when storage is blocked, so choices still last for this visit. */
let memory: Partial<Settings> | null = null;

function clean(raw: unknown): Partial<Settings> {
  const out: Record<string, unknown> = {};
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    const v = src[key];
    const ok =
      key === 'pet'
        ? typeof v === 'string'
        : key === 'size'
          ? v === 'S' || v === 'M' || v === 'L'
          : key === 'chatView'
            ? v === 'docked' || v === 'dialog'
            : typeof v === typeof fallback && (typeof v !== 'number' || Number.isFinite(v));
    if (ok) out[key] = v;
  }
  return out;
}

export function savedSettings(): Partial<Settings> {
  if (memory) return memory;
  try {
    return clean(JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null'));
  } catch {
    return {};
  }
}

/** Saved choices on top of the site's own defaults. */
export function getSettings(siteDefaults: Partial<Settings> = {}): Settings {
  return { ...DEFAULTS, ...siteDefaults, ...savedSettings() };
}

function store(next: Partial<Settings>) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = next;
  }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

export function saveSettings(patch: Partial<Settings>) {
  store({ ...savedSettings(), ...clean(patch) });
}

/** Forgets every choice, including the settings a site added. Pets the visitor added are kept. */
export function resetSettings() {
  clearExtras();
  memory = null;
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    /* nothing was saved */
  }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

/** Runs `fn` when settings change here or in another tab. Returns an unsubscribe function. */
export function onSettings(fn: () => void) {
  const other = (e: StorageEvent) => (e.key === SETTINGS_KEY || e.key === EXTRAS_KEY || e.key === null) && fn();
  window.addEventListener(SETTINGS_EVENT, fn);
  window.addEventListener(EXTRAS_EVENT, fn);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener(SETTINGS_EVENT, fn);
    window.removeEventListener(EXTRAS_EVENT, fn);
    window.removeEventListener('storage', other);
  };
}
