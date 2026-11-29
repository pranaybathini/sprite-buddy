import { readLimited, withTimeout } from '../core/limits';

/** A page of the site the visitor can write lines for. */
export interface SitePage {
  path: string;
  /** Link text, or a name made from the path. */
  label: string;
}

const MAX_PAGES = 100;
const MAX_LABEL = 40;
/** Links to files are not pages. */
const FILES = new Set([
  'pdf',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'webp',
  'ico',
  'zip',
  'xml',
  'json',
  'txt',
  'css',
  'js',
]);

function cleanPath(pathname: string): string | null {
  let path = pathname;
  while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  const last = path.slice(path.lastIndexOf('/') + 1);
  const dot = last.lastIndexOf('.');
  if (dot > 0 && FILES.has(last.slice(dot + 1).toLowerCase())) return null;
  return path.startsWith('/') && path.length <= 200 && !/\s/.test(path) ? path : null;
}

function nameFrom(path: string) {
  if (path === '/') return 'Home';
  const words = decodeSegment(path.slice(path.lastIndexOf('/') + 1))
    .replace(/[-_]+/g, ' ')
    .trim();
  return words ? words[0].toUpperCase() + words.slice(1) : path;
}

function decodeSegment(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Pages this page links to on its own site, named by their link text. */
export function linkedPages(root: ParentNode = document): SitePage[] {
  const found = new Map<string, string>();
  for (const a of root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const href = a.getAttribute('href') ?? '';
    let url: URL;
    try {
      url = new URL(href, location.href);
    } catch {
      continue;
    }
    if (url.origin !== location.origin || (url.protocol !== 'http:' && url.protocol !== 'https:')) continue;
    const path = cleanPath(url.pathname);
    if (!path) continue;
    const text = (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL);
    if (!found.has(path) || (!found.get(path) && text)) found.set(path, text);
  }
  return [...found].map(([path, text]) => ({ path, label: text || nameFrom(path) }));
}

/** Pages a sitemap lists. Only the path of each address is used, so a sitemap written for the live site still works locally. */
export async function sitemapPages(url: string | null): Promise<SitePage[]> {
  if (!url) return [];
  try {
    const res = await withTimeout(fetch(new URL(url, location.href)));
    if (!res.ok) return [];
    const xml = new DOMParser().parseFromString(await withTimeout(readLimited(res)), 'application/xml');
    const pages: SitePage[] = [];
    for (const loc of xml.getElementsByTagName('loc')) {
      try {
        const path = cleanPath(new URL((loc.textContent ?? '').trim(), location.href).pathname);
        if (path) pages.push({ path, label: nameFrom(path) });
      } catch {
        /* an unreadable address is skipped */
      }
    }
    return pages;
  } catch {
    return [];
  }
}

let sitemapCache: Promise<SitePage[]> | undefined;

/** The sitemap a page points to with `<link rel="sitemap">`. Nothing is fetched on a guess. */
function advertisedSitemap(): string | null {
  return document.querySelector('link[rel~="sitemap"]')?.getAttribute('href') ?? null;
}

/**
 * Finds the site's pages from the links on this page, read each time because single page apps change
 * them as the visitor moves around, and from a sitemap if one is named, fetched once. Home is always
 * offered and comes first.
 */
export async function findPages(sitemap: string | null = null): Promise<SitePage[]> {
  sitemapCache ??= sitemapPages(sitemap ?? advertisedSitemap());
  const all = new Map<string, SitePage>([['/', { path: '/', label: 'Home' }]]);
  for (const page of [...linkedPages(), ...(await sitemapCache)]) {
    const known = all.get(page.path);
    if (!known || (page.path === '/' && page.label !== 'Home')) all.set(page.path, page);
  }
  return [...all.values()]
    .sort((a, b) => (a.path === '/' ? -1 : b.path === '/' ? 1 : a.path.localeCompare(b.path)))
    .slice(0, MAX_PAGES);
}

/** Forgets the sitemap, so the next search reads it again. */
export function forgetPages() {
  sitemapCache = undefined;
}
