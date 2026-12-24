// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import '../src/element';
import { COUNTS, serve } from './helpers';

vi.mock('../src/elements/chat', () => {
  throw new Error('404');
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

it('reports a chat that cannot load, as after an update of the site, and stays usable', async () => {
  vi.stubGlobal('requestIdleCallback', (run: () => void) => setTimeout(run, 0));
  vi.stubGlobal(
    'fetch',
    serve({
      '/pets/index.json': { pets: [{ id: 'a', name: 'A' }] },
      '/pets/a/pet.json': { id: 'a', displayName: 'A', spriteVersionNumber: 2, frameCounts: COUNTS },
    }),
  );
  document.body.innerHTML = '<sprite-buddy pets="/pets/index.json" chat-url="/api/chat"></sprite-buddy>';
  const el = document.body.firstElementChild!;
  const failed = vi.fn();
  el.addEventListener('buddy-error', failed);
  const chat = () => el.shadowRoot!.querySelector<HTMLElement>('.dock [data-key="chat"]');
  await vi.waitFor(() => expect(chat()).toBeTruthy());
  chat()!.click();
  await vi.waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(el.shadowRoot!.querySelector('.mage')).toBeNull();
});
