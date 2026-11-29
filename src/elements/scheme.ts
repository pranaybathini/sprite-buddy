/**
 * Light or dark, taken from the page the element sits in, so it matches the site and not the system.
 * A page says which it is in one of three ways: a `dark` or `light` class or a `data-theme` value on
 * <html> or <body>, the CSS `color-scheme`, or simply its background colour. The system setting is only
 * deciding vote only for a page that lets the system choose with `color-scheme: light dark`.
 */
type Scheme = 'light' | 'dark';

const NAMES = /(?:^|[\s_-])(dark|light)(?:$|[\s_-])/;

function named(el: Element): Scheme | null {
  const words = [
    el.getAttribute('data-theme'),
    el.getAttribute('data-mode'),
    el.getAttribute('data-color-mode'),
    el.className,
  ]
    .filter((v): v is string => typeof v === 'string')
    .join(' ')
    .toLowerCase();
  return (NAMES.exec(words)?.[1] as Scheme | undefined) ?? null;
}

function luminance(color: string): number | null {
  const parts = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?/.exec(color);
  if (!parts) return null;
  const alpha = parts[4] === undefined ? 1 : parseFloat(parts[4]) / (parts[4].endsWith('%') ? 100 : 1);
  if (alpha < 0.5) return null;
  const [r, g, b] = [1, 2, 3].map((i) => Number(parts[i]) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const systemDark = () => (typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : undefined);

/** The scheme of the page now. */
export function pageScheme(): Scheme {
  const root = document.documentElement;
  const body = document.body;
  for (const el of [root, body]) {
    const hinted = el && named(el);
    if (hinted) return hinted;
  }
  const declared = getComputedStyle(root).colorScheme;
  if (declared === 'dark' || declared === 'light') return declared;
  for (const el of [body, root]) {
    const light = el && luminance(getComputedStyle(el).backgroundColor);
    if (light !== null && light !== undefined) return light < 0.5 ? 'dark' : 'light';
  }
  // a transparent page shows the browser's canvas: white, unless the page lets the system choose it
  return declared.includes('dark') && systemDark()?.matches ? 'dark' : 'light';
}

/** Keeps `data-scheme` on the host in step with the page until `signal` aborts. */
export function followPageScheme(host: HTMLElement, signal: AbortSignal) {
  const apply = () => host.setAttribute('data-scheme', pageScheme());
  apply();
  const watcher = new MutationObserver(apply);
  const options = {
    attributes: true,
    attributeFilter: ['class', 'data-theme', 'data-mode', 'data-color-mode', 'style'],
  };
  watcher.observe(document.documentElement, options);
  if (document.body) watcher.observe(document.body, options);
  const media = systemDark();
  media?.addEventListener('change', apply);
  signal.addEventListener('abort', () => {
    watcher.disconnect();
    media?.removeEventListener('change', apply);
  });
}
