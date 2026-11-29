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
