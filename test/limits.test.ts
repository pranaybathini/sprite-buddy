import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_LIST_PETS, queue, readLimited, readTextStream, withTimeout } from '../src/core/limits';
import { loadPet, loadPetList } from '../src/core/load';
import { matchPath, parseLines } from '../src/core/paths';

afterEach(() => vi.unstubAllGlobals());

const stream = (chunks: string[]) =>
  new Response(
    new ReadableStream({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(new TextEncoder().encode(chunk)));
        controller.close();
      },
    }),
  );

describe('readLimited', () => {
  it('stops reading a body that never says how big it is', async () => {
    await expect(readLimited(stream(['x'.repeat(600), 'y'.repeat(600)]), 1000)).rejects.toThrow(/too large/);
    await expect(readLimited(stream(['{"a":', '1}']), 1000)).resolves.toBe('{"a":1}');
  });

  it('refuses a body whose size header is too big', async () => {
    const res = new Response('{}', { headers: { 'content-length': '999999999' } });
    await expect(readLimited(res)).rejects.toThrow(/too large/);
  });

  it('counts bytes, not characters', async () => {
    await expect(readLimited(stream(['\u20ac'.repeat(50)]), 100)).rejects.toThrow(/too large/);
  });
});

describe('readTextStream', () => {
  const bytes = (...chunks: number[][]) =>
    new Response(
      new ReadableStream({
        start(controller) {
          chunks.forEach((chunk) => controller.enqueue(new Uint8Array(chunk)));
          controller.close();
        },
      }),
    );

  it('stops a reply that never says how big it is', async () => {
    const seen: string[] = [];
    await expect(readTextStream(stream(['x'.repeat(600), 'y'.repeat(600)]), (t) => seen.push(t), 1000)).rejects.toThrow(
      /too large/,
    );
  });

  it('keeps a character that arrives split across two chunks', async () => {
    const seen: string[] = [];
    // the euro sign is the three bytes e2 82 ac
    await readTextStream(bytes([0xe2, 0x82], [0xac]), (t) => seen.push(t));
    expect(seen.join('')).toBe('\u20ac');
  });

  it('refuses a reply whose size header is too big', async () => {
    const res = new Response('hi', { headers: { 'content-length': '999999999' } });
    await expect(readTextStream(res, () => {})).rejects.toThrow(/too large/);
  });
});

describe('withTimeout', () => {
  it('gives up on a request that never answers', async () => {
    await expect(withTimeout(new Promise(() => {}), 20)).rejects.toThrow(/too long/);
  });
});

describe('queue', () => {
  it('runs only a few tasks at once', async () => {
    const limit = queue(2);
    let running = 0;
    let peak = 0;
    const task = async () => {
      peak = Math.max(peak, ++running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running--;
    };
    await Promise.all(Array.from({ length: 10 }, () => limit(task)));
    expect(peak).toBe(2);
  });
});

describe('remote pet list', () => {
  it('keeps only the first pets of a very long list', async () => {
    const pets = Array.from({ length: MAX_LIST_PETS + 100 }, (_, i) => ({ id: `p${i}` }));
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify({ pets }))));
    expect(await loadPetList('https://example.com/pets/index.json')).toHaveLength(MAX_LIST_PETS);
  });
});

describe('remote sheet', () => {
  /** The first bytes of a PNG that claims the given size. */
  const png = (width: number, height: number, extra = 0) => {
    const bytes = new Uint8Array(32 + extra);
    const view = new DataView(bytes.buffer);
    view.setUint32(0, 0x89504e47);
    bytes.set(new TextEncoder().encode('IHDR'), 12);
    view.setUint32(16, width);
    view.setUint32(20, height);
    return bytes;
  };
  const serve = (sheet: Uint8Array) =>
    vi.stubGlobal('fetch', (url: string) =>
      Promise.resolve(
        /\.json$/.test(url) ? new Response(JSON.stringify({ id: 'x' })) : new Response(sheet as BodyInit),
      ),
    );

  it('refuses a sheet of the wrong size before decoding it', async () => {
    const decode = vi.fn(() => Promise.resolve());
    vi.stubGlobal(
      'Image',
      class {
        decode = decode;
      },
    );
    URL.createObjectURL = vi.fn(() => 'blob:x');
    serve(png(60000, 60000));
    await expect(loadPet('/pets/x')).rejects.toThrow(/60000 by 60000/);
    expect(decode).not.toHaveBeenCalled();
  });

  it('refuses a sheet that is far too big', async () => {
    serve(png(1536, 1872, 21 * 1024 * 1024));
    await expect(loadPet('/pets/x')).rejects.toThrow(/Could not load the spritesheet/);
  });
});

describe('lines patterns', () => {
  it('matches a hostile pattern in linear time', () => {
    const start = performance.now();
    expect(matchPath(`${'a*'.repeat(2000)}b`, 'a'.repeat(5000))).toBe(false);
    expect(performance.now() - start).toBeLessThan(1500);
  });

  it('still matches the usual patterns', () => {
    expect(matchPath('/blog/*', '/blog/a/b')).toBe(true);
    expect(matchPath('/about', '/about/')).toBe(true);
    expect(matchPath('/a.b', '/aXb')).toBe(false);
    expect(matchPath('*', '/anything')).toBe(true);
    expect(matchPath('/a*c*e', '/abcde')).toBe(true);
    expect(matchPath('/a*c*e', '/abcdx')).toBe(false);
  });

  it('caps how many keys, and how long a key, a lines file may bring', () => {
    const body = Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`/p${i}`, ['hi']]));
    expect(Object.keys(parseLines(body))).toHaveLength(500);
    expect(parseLines({ ['x'.repeat(300)]: ['hi'] })).toEqual({});
  });
});
