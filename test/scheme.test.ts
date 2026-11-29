// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { followPageScheme, pageScheme } from '../src/elements/scheme';

afterEach(() => {
  document.documentElement.removeAttribute('class');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('style');
  document.body.removeAttribute('style');
  vi.unstubAllGlobals();
});

describe('page scheme', () => {
  it('reads a dark or light class or data-theme from the page', () => {
    document.documentElement.className = 'antialiased dark';
    expect(pageScheme()).toBe('dark');
    document.documentElement.className = 'theme-light';
    expect(pageScheme()).toBe('light');
    document.documentElement.className = '';
    document.documentElement.setAttribute('data-theme', 'Dark');
    expect(pageScheme()).toBe('dark');
  });

  it('does not take "darkroom" or similar class names for a scheme', () => {
    document.documentElement.className = 'darkroom';
    expect(pageScheme()).toBe('light');
  });

  it('reads the declared color-scheme, then the background colour', () => {
    document.documentElement.style.colorScheme = 'dark';
    expect(pageScheme()).toBe('dark');
    document.documentElement.style.colorScheme = '';
    document.body.style.background = 'rgb(17, 17, 30)';
    expect(pageScheme()).toBe('dark');
    document.body.style.background = 'rgb(250, 250, 250)';
    expect(pageScheme()).toBe('light');
  });

  it('treats a transparent page as light, unless it lets the system choose', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    expect(pageScheme()).toBe('light');
    document.documentElement.style.colorScheme = 'light dark';
    expect(pageScheme()).toBe('dark');
    document.documentElement.style.colorScheme = '';
    document.body.style.background = 'rgba(0, 0, 0, 0.1)';
    expect(pageScheme()).toBe('light');
    document.body.style.background = '#fff';
    expect(pageScheme()).toBe('light');
  });

  it('follows the page when the site switches theme, and stops when told', async () => {
    const host = document.createElement('div');
    const stop = new AbortController();
    followPageScheme(host, stop.signal);
    expect(host.getAttribute('data-scheme')).toBe('light');
    document.documentElement.classList.add('dark');
    await vi.waitFor(() => expect(host.getAttribute('data-scheme')).toBe('dark'));
    stop.abort();
    document.documentElement.classList.remove('dark');
    await new Promise((done) => setTimeout(done, 20));
    expect(host.getAttribute('data-scheme')).toBe('dark');
  });
});
