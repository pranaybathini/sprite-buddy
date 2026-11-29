// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { speechBubble } from '../src/elements/bubble';
import { findPages, forgetPages, linkedPages, sitemapPages } from '../src/elements/pages';
import { serve } from './helpers';

beforeEach(() => {
  forgetPages();
  document.body.innerHTML = '';
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('finding the pages of a site', () => {
  it('reads same-site links, names them by their text and skips files, other sites and scripts', () => {
    document.body.innerHTML = `
      <a href="/">  </a><a href="/blog/hello-world/">Hello   post</a><a href="/blog/hello-world">again</a>
      <a href="/about#team"></a><a href="https://other.example/x">away</a><a href="/cv.PDF">cv</a>
      <a href="javascript:alert(1)">js</a><a href="/a b">space</a><a href="http://[bad">bad</a><a href="/%E0%A4%A">odd</a>`;
    const found = linkedPages();
    expect(found).toContainEqual({ path: '/', label: 'Home' });
    expect(found).toContainEqual({ path: '/blog/hello-world', label: 'Hello post' });
    expect(found).toContainEqual({ path: '/about', label: 'About' });
    expect(found.some((p) => /other|cv|alert|a b/.test(p.path))).toBe(false);
  });

  it('adds the pages a sitemap lists by their path, whatever host it names', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          '<urlset><url><loc>https://live.example/pricing</loc></url><url><loc>https://live.example/logo.png</loc></url><url><loc>/</loc></url></urlset>',
        ),
    );
    expect((await sitemapPages('/sitemap.xml')).map((p) => p.path)).toEqual(['/pricing', '/']);
  });

  it('gives nothing when the sitemap is missing, broken or unreachable', async () => {
    vi.stubGlobal('fetch', serve({}));
    expect(await sitemapPages('/sitemap.xml')).toEqual([]);
    expect(await sitemapPages(null)).toEqual([]);
    vi.stubGlobal('fetch', async () => Promise.reject(new Error('offline')));
    expect(await sitemapPages('/sitemap.xml')).toEqual([]);
  });

  it('puts Home first, keeps link text over a sitemap name, and looks once', async () => {
    document.body.innerHTML = '<link rel="sitemap" href="/map.xml"><a href="/zeta">Zed</a><a href="/">Start</a>';
    const fetcher = vi.fn(
      async () => new Response('<urlset><url><loc>/alpha</loc></url><url><loc>/zeta</loc></url></urlset>'),
    );
    vi.stubGlobal('fetch', fetcher);
    const pages = await findPages();
    expect(pages.map((p) => [p.path, p.label])).toEqual([
      ['/', 'Start'],
      ['/alpha', 'Alpha'],
      ['/zeta', 'Zed'],
    ]);
    await findPages();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe('speech bubble drawing', () => {
  it('draws an outline of text-free SVG for every style, above or below the pet', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(220);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(90);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const bubble = speechBubble('hi', { up: i % 2 === 0, right: i % 3 === 0, petWidth: 96, onClose: () => {} });
      bubble.redraw();
      bubble.redraw();
      const outline = bubble.element.querySelector('.frame > svg')!;
      expect(outline.querySelector('script, foreignObject, text')).toBeNull();
      expect(outline.getAttribute('viewBox')).toBe('0 0 220 90');
      seen.add(
        [...outline.querySelectorAll('g[filter] *')]
          .map((n) => `${n.tagName}.${n.getAttribute('class')}`)
          .join(' ')
          .slice(0, 60),
      );
      bubble.stop();
    }
    expect(seen.size).toBeGreaterThan(4);
  });
});
