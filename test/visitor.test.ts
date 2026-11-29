// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addCustomPet,
  listCustomPets,
  MAX_BYTES,
  MAX_PETS,
  onCustomPets,
  removeCustomPet,
  renameCustomPet,
} from '../src/core/custom';
import { ownPetControls } from '../src/elements/own-pet';
import { uploadSection } from '../src/elements/upload';
import { getSettings, resetSettings } from '../src/core/settings';

const bytes = fs.readFileSync(path.resolve(process.cwd(), 'assets/blip/spritesheet.webp'));
const sheet = (name = 'cat.webp') => new File([new Uint8Array(bytes)], name, { type: 'image/webp' });

/** jsdom cannot decode or draw images, so a sheet full of pixels stands in. */
function fakeImaging(size = { width: 1536, height: 2288 }) {
  const decode = vi.fn(() => Promise.resolve({ ...size, close: vi.fn() }));
  vi.stubGlobal('createImageBitmap', decode);
  const pixels = new Uint8ClampedArray(1536 * 2288 * 4).fill(255);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage() {},
    getImageData: () => ({ data: pixels, width: size.width, height: size.height }),
  } as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (done, type) {
    done(new Blob(['small'], { type }));
  });
  URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
  URL.revokeObjectURL = vi.fn();
  return decode;
}

beforeEach(() => document.body.replaceChildren());
afterEach(async () => {
  for (const pet of await listCustomPets()) await removeCustomPet(pet.id);
  resetSettings();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('visitor pets', () => {
  it('saves a shrunk copy, renames it and removes it, telling listeners', async () => {
    fakeImaging();
    const changed = vi.fn();
    const stop = onCustomPets(changed);
    const pet = await addCustomPet(sheet(), { name: '  Cat  ' });
    expect(pet).toMatchObject({ name: 'Cat', rowCount: 11, frame: { w: 144, h: 156 } });
    await renameCustomPet(pet.id, 'Tom');
    await renameCustomPet(pet.id, '   ');
    expect((await listCustomPets()).map((p) => p.name)).toEqual(['Tom']);
    await removeCustomPet(pet.id);
    expect(URL.revokeObjectURL).toHaveBeenCalled();
    expect(await listCustomPets()).toEqual([]);
    expect(changed.mock.calls.length).toBeGreaterThanOrEqual(3);
    stop();
  });

  it('refuses a wrong size from the header without decoding it', async () => {
    const decode = fakeImaging();
    const huge = new Uint8Array(32);
    const view = new DataView(huge.buffer);
    view.setUint32(0, 0x89504e47);
    huge.set(new TextEncoder().encode('IHDR'), 12);
    view.setUint32(16, 60000);
    view.setUint32(20, 60000);
    await expect(addCustomPet(new Blob([huge], { type: 'image/png' }))).rejects.toThrow(/60000 by 60000/);
    expect(decode).not.toHaveBeenCalled();
  });

  it.each([
    ['another type', new Blob(['x'], { type: 'image/svg+xml' }), /WebP or PNG/],
    ['too large', new Blob([new Uint8Array(MAX_BYTES + 1)], { type: 'image/png' }), /12 MB/],
    ['not an image', new Blob(['hello'.repeat(20)], { type: 'image/png' }), /not a PNG or WebP/],
  ])('refuses a file of %s', async (_, file, message) => {
    await expect(addCustomPet(file)).rejects.toThrow(message);
  });

  it('refuses an image the browser cannot read', async () => {
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new Error('bad')));
    await expect(addCustomPet(sheet())).rejects.toThrow(/could not be read/);
  });

  it('stops at the limit', async () => {
    fakeImaging();
    for (let i = 0; i < MAX_PETS; i++) await addCustomPet(sheet());
    await expect(addCustomPet(sheet())).rejects.toThrow(/Remove one/);
  });

  it('explains blocked storage and lists nothing', async () => {
    vi.spyOn(indexedDB, 'open').mockImplementation(() => {
      throw new Error('blocked');
    });
    await expect(addCustomPet(sheet())).rejects.toThrow(/blocking local storage/);
    expect(await listCustomPets()).toEqual([]);
    vi.restoreAllMocks();
  });
});

describe('upload section', () => {
  const choose = (root: HTMLElement, files: File[]) => {
    const input = root.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    input.dispatchEvent(new Event('change'));
  };

  it('takes the name from pet.json, saves the pet and chooses it', async () => {
    fakeImaging();
    const upload = uploadSection();
    const root = upload.element;
    const name = root.querySelector<HTMLInputElement>('input[type="text"]')!;
    const json = new File([JSON.stringify({ displayName: 'Felix' })], 'pet.json', { type: 'application/json' });
    choose(root, [sheet(), json]);
    await vi.waitFor(() => expect(name.value).toBe('Felix'));
    root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(root.querySelector('.note')!.textContent).toBe('Felix is now your buddy.'));
    expect(getSettings().pet).toMatch(/^custom-/);
    expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });

  it('copes with a broken pet.json, accepts a drop and respects the limit', async () => {
    const upload = uploadSection();
    const root = upload.element;
    const drop = root.querySelector('.drop')!;
    drop.dispatchEvent(new Event('dragenter', { cancelable: true }));
    expect(drop.hasAttribute('data-over')).toBe(true);
    const event = new Event('drop', { cancelable: true });
    Object.assign(event, { dataTransfer: { files: [sheet('dog.webp'), new File(['{'], 'pet.json')] } });
    drop.dispatchEvent(event);
    await vi.waitFor(() => expect(root.querySelector('.note')!.textContent).toContain('could not be read'));
    expect(root.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe('dog');
    upload.setFull(true);
    expect(root.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });
});

describe('rename and remove controls', () => {
  const setup = async () => {
    fakeImaging();
    const pet = await addCustomPet(sheet(), { name: 'Cat' });
    const host = { announce: vi.fn(), failed: vi.fn() };
    const row = ownPetControls(pet.id, pet.name, host);
    document.body.append(row);
    const button = (label: string) => row.querySelector<HTMLButtonElement>(`[aria-label="${label} Cat"]`)!;
    return { row, host, button };
  };
  const names = async () => (await listCustomPets()).map((p) => p.name);

  it('renames on Enter and leaves the name alone on Escape', async () => {
    const { row, button } = await setup();
    const rename = (value: string, key: string) => {
      button('Rename').click();
      const field = row.querySelector('input')!;
      field.value = value;
      field.dispatchEvent(new KeyboardEvent('keydown', { key }));
    };
    rename('Nope', 'Escape');
    expect(await names()).toEqual(['Cat']);
    rename('Tom', 'Enter');
    await vi.waitFor(async () => expect(await names()).toEqual(['Tom']));
  });

  it('removes only after a second press, and forgets the first after a while', async () => {
    const { host, button } = await setup();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const remove = button('Remove');
    remove.click();
    expect(remove.textContent).toBe('Confirm');
    vi.advanceTimersByTime(4000);
    expect(remove.textContent).toBe('Remove');
    remove.click();
    remove.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(remove.textContent).toBe('Remove');
    vi.useRealTimers();
    expect(await names()).toEqual(['Cat']);
    remove.click();
    remove.click();
    await vi.waitFor(() => expect(host.announce).toHaveBeenCalledWith('Cat was removed.'));
    expect(await names()).toEqual([]);
  });
});

/** A row table in which every state claims the same number of frames. */
const huge = (frames: number) =>
  Object.fromEntries(
    ['idle', 'runRight', 'runLeft', 'wave', 'jump', 'failed', 'waiting', 'running', 'review'].map((s, row) => [
      s,
      { row, frames },
    ]),
  );

describe('hostile storage', () => {
  /** Writes to the pets store directly, the way a script on the same origin could. */
  const writeStore = (work: (store: IDBObjectStore) => void) =>
    new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('sprite-buddy', 1);
      open.onsuccess = () => {
        const tx = open.result.transaction('pets', 'readwrite');
        work(tx.objectStore('pets'));
        tx.oncomplete = () => (open.result.close(), resolve());
        tx.onerror = () => reject(tx.error ?? new Error('The store write failed.'));
      };
    });
  const put = (record: unknown) => writeStore((store) => void store.put(record));
  const drop = (...ids: string[]) => writeStore((store) => ids.forEach((id) => store.delete(id)));

  it('ignores a stored record with a wrong shape', async () => {
    fakeImaging();
    const good = await addCustomPet(sheet(), { name: 'Cat' });
    const base = { id: 'x', name: 'X', data: new ArrayBuffer(4), type: 'image/webp', addedAt: 1, cols: 8 };
    await put({ ...base, id: 'no-rows', frame: { w: 144, h: 156 }, rowCount: 9 });
    await put({ ...base, id: 'huge-frames', frame: { w: 144, h: 156 }, rowCount: 9, rows: huge(1e9) });
    expect((await listCustomPets()).map((p) => p.id)).toEqual([good.id]);
    await drop('no-rows', 'huge-frames'); // listing hides them, so the cleanup above cannot
  });

  it('never goes over the limit when two adds race', async () => {
    fakeImaging();
    for (let i = 0; i < MAX_PETS - 1; i++) await addCustomPet(sheet());
    const results = await Promise.allSettled([addCustomPet(sheet()), addCustomPet(sheet()), addCustomPet(sheet())]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect((await listCustomPets()).length).toBe(MAX_PETS);
  });
});
