/**
 * Settings a site adds to the buddy's menu and the lab, kept in the visitor's browser like the built-in
 * ones. The site defines them in code; the visitor only ever picks among the values the site allowed.
 */
export type SettingDefinition = ToggleSetting | ChoiceSetting;

interface BaseSetting {
  /** Lower case letters, digits and dashes, starting with a letter. Used as the key in storage. */
  id: string;
  label: string;
  /** The name of one of the buddy's own icons. Unknown names are ignored. */
  icon?: string;
}

export interface ToggleSetting extends BaseSetting {
  type: 'toggle';
  default?: boolean;
}

export interface ChoiceSetting extends BaseSetting {
  type: 'choice';
  choices: readonly { value: string; label: string }[];
  /** One of the choices. The first choice when left out. */
  default?: string;
}

export type SettingValue = boolean | string;

export const EXTRAS_KEY = 'sprite-buddy:extras';
export const EXTRAS_EVENT = 'sprite-buddy:extras';
export const MAX_EXTRAS = 12;
const MAX_CHOICES = 8;
const MAX_LABEL = 60;
const MAX_VALUE = 32;
/** Stored text longer than this is not read: only a few short values are ever saved. */
const MAX_STORED_CHARS = 2_000;

/**
 * The definitions live on `globalThis` so that two copies of the package on one page (the script tag
 * build beside a bundled one) share them.
 */
const REGISTRY = Symbol.for('sprite-buddy.extras');
const registry = (): Map<string, SettingDefinition> => {
  const holder = globalThis as unknown as Record<symbol, Map<string, SettingDefinition> | undefined>;
  return (holder[REGISTRY] ??= new Map<string, SettingDefinition>());
};

/** Used when storage is blocked, so choices still last for this visit. */
let memory: Record<string, SettingValue> | null = null;

function fail(message: string): never {
  throw new TypeError(`[sprite-buddy] ${message}`);
}

function isId(id: unknown): id is string {
  if (typeof id !== 'string' || id.length === 0 || id.length > MAX_VALUE) return false;
  return [...id].every((c, i) => (c >= 'a' && c <= 'z') || (i > 0 && ((c >= '0' && c <= '9') || c === '-')));
}

function checkText(text: unknown, what: string, max: number) {
  if (typeof text !== 'string' || text.trim() === '' || text.length > max)
    fail(`${what} must be text of 1 to ${max} characters.`);
}

function check(def: unknown): SettingDefinition {
  if (!def || typeof def !== 'object') fail('defineSetting needs an object.');
  const d = def as Record<string, unknown>;
  if (!isId(d.id)) fail('A setting id is lower case letters, digits and dashes, starting with a letter.');
  checkText(d.label, 'A setting label', MAX_LABEL);
  const icon = typeof d.icon === 'string' ? d.icon : undefined;
  if (d.type === 'toggle') {
    if (d.default !== undefined && typeof d.default !== 'boolean') fail('A toggle default is true or false.');
    return { id: d.id, label: d.label as string, type: 'toggle', default: d.default ?? false, icon };
  }
  if (d.type !== 'choice') fail('A setting type is "toggle" or "choice".');
  const choices = d.choices;
  if (!Array.isArray(choices) || choices.length === 0 || choices.length > MAX_CHOICES)
    fail(`A choice setting needs 1 to ${MAX_CHOICES} choices.`);
  const seen = new Set<string>();
  const clean = choices.map((c: { value?: unknown; label?: unknown }) => {
    checkText(c?.value, 'A choice value', MAX_VALUE);
    checkText(c?.label, 'A choice label', MAX_LABEL);
    if (seen.has(c.value as string)) fail('Choice values must be different from each other.');
    seen.add(c.value as string);
    return { value: c.value as string, label: c.label as string };
  });
  const fallback = d.default ?? clean[0].value;
  if (typeof fallback !== 'string' || !seen.has(fallback)) fail('A choice default must be one of the choices.');
  return { id: d.id, label: d.label as string, type: 'choice', choices: clean, default: fallback, icon };
}

function allowed(def: SettingDefinition, value: unknown): value is SettingValue {
  return def.type === 'toggle' ? typeof value === 'boolean' : def.choices.some((c) => c.value === value);
}

function stored(): Record<string, unknown> {
  if (memory) return memory;
  try {
    const text = localStorage.getItem(EXTRAS_KEY) ?? '';
    if (text.length > MAX_STORED_CHARS) return {};
    const raw: unknown = JSON.parse(text || 'null');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function notify() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EXTRAS_EVENT));
}

function save(next: Record<string, SettingValue>) {
  try {
    localStorage.setItem(EXTRAS_KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = next;
  }
  notify();
}

/**
 * Adds a setting to the menu and the lab. Returns a function that removes it again, which a framework
 * calls when its component goes away. Defining an id twice replaces the first definition.
 */
export function defineSetting(definition: SettingDefinition): () => void {
  const def = check(definition);
  const all = registry();
  if (!all.has(def.id) && all.size >= MAX_EXTRAS) fail(`A site can add at most ${MAX_EXTRAS} settings.`);
  all.set(def.id, def);
  notify();
  return () => {
    if (all.get(def.id) === def) {
      all.delete(def.id);
      notify();
    }
  };
}

/** The definitions, in the order they were added. */
export function listSettings(): readonly SettingDefinition[] {
  return [...registry().values()];
}

/** What the visitor chose, or the site's default. `undefined` when no such setting is defined. */
export function getSetting(id: string): SettingValue | undefined {
  const def = registry().get(id);
  if (!def) return undefined;
  const value = Object.prototype.hasOwnProperty.call(stored(), id) ? stored()[id] : undefined;
  return allowed(def, value) ? value : def.default;
}

/** Saves a value the setting allows. Anything else is ignored. */
export function setSetting(id: string, value: SettingValue) {
  const def = registry().get(id);
  if (!def || !allowed(def, value)) return;
  const next: Record<string, SettingValue> = {};
  for (const other of registry().values()) {
    const v = other.id === id ? value : getSetting(other.id);
    if (v !== undefined && v !== other.default) next[other.id] = v;
  }
  save(next);
}

/** Runs `fn` with the new value whenever this setting changes, here or in another tab. */
export function onSetting(id: string, fn: (value: SettingValue) => void) {
  let last = getSetting(id);
  const check = () => {
    const now = getSetting(id);
    if (now === undefined || now === last) return;
    last = now;
    fn(now);
  };
  const other = (e: StorageEvent) => (e.key === EXTRAS_KEY || e.key === null) && check();
  window.addEventListener(EXTRAS_EVENT, check);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener(EXTRAS_EVENT, check);
    window.removeEventListener('storage', other);
  };
}

/** Forgets what visitors chose. The definitions stay. */
export function clearExtras() {
  memory = null;
  try {
    localStorage.removeItem(EXTRAS_KEY);
  } catch {
    /* nothing was saved */
  }
  notify();
}
