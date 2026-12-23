// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BuddyLab, SpriteBuddy } from '../src/react';
import { makePet } from './helpers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('React wrappers', () => {
  it('renders attributes on the server', () => {
    const html = renderToString(<SpriteBuddy pets="/p/index.json" labUrl="/lab" hideOn="/x*" wander inline size="L" />);
    for (const part of ['<sprite-buddy', 'lab-url="/lab"', 'hide-on="/x*"', 'wander=""', 'inline=""', 'size="L"']) {
      expect(html).toContain(part);
    }
    expect(renderToString(<BuddyLab theme="dark" />)).toBe('<buddy-lab theme="dark"></buddy-lab>');
  });

  it('passes the chat address to both elements', () => {
    for (const html of [
      renderToString(<SpriteBuddy chatUrl="/api/chat" />),
      renderToString(<BuddyLab chatUrl="/api/chat" />),
    ])
      expect(html).toContain('chat-url="/api/chat"');
    expect(renderToString(<SpriteBuddy chatUrl="/api/chat" chatView="dialog" />)).toContain('chat-view="dialog"');
    const words = renderToString(<SpriteBuddy chatGreeting="Hey!" chatSuggestions={['Projects', 'Writing']} />);
    expect(words).toContain('chat-greeting="Hey!"');
    expect(words).toContain('chat-suggestions="Projects|Writing"');
  });

  it('passes features, sitemap and the search index to both elements', () => {
    const shared = { features: ['size', 'hide'] as const, sitemap: '/sitemap.xml', searchIndex: '/search.json' };
    for (const html of [
      renderToString(<SpriteBuddy {...shared} />),
      renderToString(<BuddyLab {...shared} lines="/l.json" />),
    ]) {
      for (const part of ['features="size hide"', 'sitemap="/sitemap.xml"', 'search-index="/search.json"'])
        expect(html).toContain(part);
    }
    expect(renderToString(<BuddyLab lines="/l.json" />)).toContain('lines="/l.json"');
    // an empty list switches everything off, which is not the same as leaving it out
    expect(renderToString(<SpriteBuddy features="" />)).toContain('features=""');
    expect(renderToString(<SpriteBuddy features={[]} />)).toContain('features=""');
    expect(renderToString(<SpriteBuddy />)).not.toContain('features');
  });

  it('sets attributes in the browser and forwards events to the latest handlers', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    const first = vi.fn();
    const latest = vi.fn();
    const error = vi.fn();
    const view = (onClick: () => void) => (
      <StrictMode>
        <SpriteBuddy inline lines="/l.json" pet="a" onPetClick={onClick} onPetChange={onClick} onError={error} />
      </StrictMode>
    );
    await act(async () => root.render(view(first)));
    await act(async () => root.render(view(latest)));
    const el = host.querySelector('sprite-buddy')!;
    expect(el.getAttribute('lines')).toBe('/l.json');
    expect(el.hasAttribute('inline')).toBe(true);
    expect(el.hasAttribute('wander')).toBe(false);
    for (const name of ['buddy-click', 'buddy-change']) {
      el.dispatchEvent(new CustomEvent(name, { detail: { pet: makePet() } }));
    }
    el.dispatchEvent(new CustomEvent('buddy-error', { detail: { error: 'x' } }));
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenCalledExactlyOnceWith('x');
    await act(async () => root.unmount());
  });
});
