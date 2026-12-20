// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { DEFAULTS } from '../src/core/settings';
import { buildMenu, safeHref, type MenuModel } from '../src/elements/menu';

const menu = (chat: boolean) => {
  const can: MenuModel['can'] = {
    size: false,
    wander: false,
    look: false,
    talk: false,
    search: false,
    chat,
    corner: false,
    hide: false,
    upload: false,
  };
  return buildMenu({
    title: 'Blip',
    portrait: null,
    companions: null,
    settings: DEFAULTS,
    can,
    labUrl: null,
    onHide: () => {},
  });
};

describe('chat switch', () => {
  it('is offered only when chat can be used', () => {
    expect(menu(true).querySelector('[data-key="chat"]')?.textContent).toBe('Chat');
    expect(menu(false).querySelector('[data-key="chat"]')).toBeNull();
  });
});

describe('safeHref', () => {
  it('allows web addresses and paths on the site', () => {
    for (const href of ['/buddy-lab', 'buddy-lab.html', 'https://example.com/lab', 'http://example.com'])
      expect(safeHref(href)).toBe(true);
  });

  it('refuses script and data links, however they are spelled', () => {
    for (const href of ['javascript:alert(1)', ' JaVa\tScRiPt:alert(1)', 'data:text/html,hi', 'vbscript:x'])
      expect(safeHref(href)).toBe(false);
  });
});
