// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPet } from '../src/core/load';
import { spriteStyle } from '../src/core/player';

/** Mirrors the browser's ImageData, whose width and height live on the prototype. */
class FakeImageData {
  #w = 1536;
  #h = 1872;
  data = new Uint8ClampedArray(1536 * 1872 * 4).fill(255);
  get width() {
    return this.#w;
  }
  get height() {
    return this.#h;
  }
}

afterEach(() => vi.restoreAllMocks());

describe('regressions', () => {
  it('loads a pet when ImageData exposes its size through getters', async () => {
    // a PNG header that claims the right size; the sheet is checked from it before anything decodes
    const header = new Uint8Array(32);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x89504e47);
    header.set(new TextEncoder().encode('IHDR'), 12);
    view.setUint32(16, 1536);
    view.setUint32(20, 1872);
    vi.stubGlobal('fetch', async (url: string) =>
      /\.json$/.test(url) ? new Response(JSON.stringify({ id: 'x' })) : new Response(header),
    );
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 1536;
        naturalHeight = 1872;
        decode = async () => {};
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage() {},
      getImageData: () => new FakeImageData(),
    } as never);
    await expect(loadPet('/pets/x')).resolves.toMatchObject({ id: 'x' });
  });

  it('sizes an 11 row sheet by its real row count', async () => {
    const rows = Object.fromEntries(
      ['idle', 'runRight', 'runLeft', 'wave', 'jump', 'failed', 'waiting', 'running', 'review'].map((s, row) => [
        s,
        { row, frames: 6 },
      ]),
    );
    const pet = { id: 'v2', name: 'v2', sheet: '/x', frame: { w: 192, h: 208 }, cols: 8, rowCount: 11, rows } as never;
    expect(spriteStyle(pet, 'idle', 192).backgroundSize).toBe('1536px 2288px');
  });
});
