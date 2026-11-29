/**
 * Pets a visitor adds live only in this browser's IndexedDB. The sheet is checked and shrunk
 * on the device and nothing is uploaded anywhere.
 */
import { analyzeSheet, SheetError, sheetRowCount } from './analyze';
import { HEADER_BYTES, imageInfo } from './image';
import { COLS, FRAME, PET_STATES, type Pet } from './types';

export const MAX_PETS = 12;
export const MAX_BYTES = 12 * 1024 * 1024;
export const PETS_EVENT = 'sprite-buddy:pets';
const SCALE = 0.75;
const LIMIT_MESSAGE = `You can keep up to ${MAX_PETS} pets of your own. Remove one to make room.`;
const DB = 'sprite-buddy';
const STORE = 'pets';

interface Stored extends Omit<Pet, 'sheet'> {
  /** The sheet as bytes: Safari cannot always store a Blob. */
  data: ArrayBuffer;
  type: string;
  addedAt: number;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('The browser storage request failed.'));
  });
}

async function withStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => Promise<T>): Promise<T> {
  const open = indexedDB.open(DB, 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: 'id' });
  const db = await request(open);
  try {
    const tx = db.transaction(STORE, mode);
    const committed = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error ?? new Error('The browser storage change was cancelled.'));
    });
    const result = await work(tx.objectStore(STORE));
    await committed;
    return result;
  } finally {
    db.close();
  }
}

// one object URL per stored pet, so refreshing the list never reloads a sheet
const urls = new Map<string, string>();

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= COLS;

/** True when a stored record has the shape this code reads, since the database is writable by any script on the page. */
function isStored(r: unknown): r is Stored {
  const s = r as Stored | null;
  if (!s || typeof s !== 'object' || typeof s.id !== 'string' || typeof s.name !== 'string') return false;
  if (s.name.length > 200 || (s.description !== undefined && typeof s.description !== 'string')) return false;
  // checked by tag, since a buffer read from the database can come from another realm
  if (
    Object.prototype.toString.call(s.data) !== '[object ArrayBuffer]' ||
    typeof s.type !== 'string' ||
    typeof s.addedAt !== 'number'
  )
    return false;
  if (s.cols !== COLS || (s.rowCount !== 9 && s.rowCount !== 11)) return false;
  if (!(s.frame?.w > 0 && s.frame.w <= FRAME.w && s.frame.h > 0 && s.frame.h <= FRAME.h)) return false;
  return PET_STATES.every((state) => {
    const row = s.rows?.[state];
    return !!row && Number.isInteger(row.row) && row.row >= 0 && row.row < s.rowCount && isCount(row.frames);
  });
}

function toPet({ data, type, addedAt: _, ...pet }: Stored): Pet {
  let sheet = urls.get(pet.id);
  if (!sheet) urls.set(pet.id, (sheet = URL.createObjectURL(new Blob([data], { type }))));
  return { ...pet, sheet };
}

let channel: BroadcastChannel | null | undefined;
const tabs = () =>
  channel === undefined
    ? (channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(PETS_EVENT) : null)
    : channel;

function changed() {
  window.dispatchEvent(new Event(PETS_EVENT));
  tabs()?.postMessage(1);
}

/** Runs `fn` when the visitor's pets change here or in another tab. */
export function onCustomPets(fn: () => void) {
  window.addEventListener(PETS_EVENT, fn);
  tabs()?.addEventListener('message', fn);
  return () => {
    window.removeEventListener(PETS_EVENT, fn);
    tabs()?.removeEventListener('message', fn);
  };
}

/** Every pet this visitor added, oldest first. Empty when storage is unavailable. */
export async function listCustomPets(): Promise<Pet[]> {
  try {
    const all = await withStore('readonly', (s) => request(s.getAll() as IDBRequest<Stored[]>));
    const pets = all.filter(isStored).sort((a, b) => a.addedAt - b.addedAt);
    // a pet removed in another tab no longer needs its object URL
    const kept = new Set(pets.map((p) => p.id));
    for (const [id, url] of urls) {
      if (kept.has(id)) continue;
      URL.revokeObjectURL(url);
      urls.delete(id);
    }
    return pets.map(toPet);
  } catch {
    return [];
  }
}

/** Checks a spritesheet, shrinks it and saves it. Throws a message that can be shown to a person. */
export async function addCustomPet(file: Blob, details: { name?: string; description?: string } = {}): Promise<Pet> {
  if (!/^image\/(webp|png)$/.test(file.type)) throw new SheetError('The spritesheet needs to be a WebP or PNG image.');
  if (file.size > MAX_BYTES)
    throw new SheetError('That image is larger than 12 MB, which is far beyond a normal pet sheet.');
  let count: number;
  try {
    count = await withStore('readonly', (s) => request(s.count()));
  } catch {
    throw new SheetError('This browser is blocking local storage, so pets cannot be saved here.');
  }
  if (count >= MAX_PETS) throw new SheetError(LIMIT_MESSAGE);

  // refuse a wrong size from the header, before the browser spends memory decoding it
  const header = imageInfo(new Uint8Array(await file.slice(0, HEADER_BYTES).arrayBuffer()));
  sheetRowCount(header.width, header.height);

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new SheetError('That file could not be read as an image.');
  }
  let rowCount: number;
  let rows: Pet['rows'];
  let blob: Blob | null;
  const frame = { w: FRAME.w * SCALE, h: FRAME.h * SCALE };
  try {
    rowCount = sheetRowCount(bitmap.width, bitmap.height);
    const full = document.createElement('canvas');
    full.width = bitmap.width;
    full.height = bitmap.height;
    const ctx = full.getContext('2d', { willReadFrequently: true });
    const small = document.createElement('canvas');
    small.width = COLS * frame.w;
    small.height = rowCount * frame.h;
    const out = small.getContext('2d');
    if (!ctx || !out) throw new SheetError('This browser cannot process images.');
    ctx.drawImage(bitmap, 0, 0);
    rows = analyzeSheet(ctx.getImageData(0, 0, full.width, full.height));
    out.imageSmoothingQuality = 'high';
    out.drawImage(full, 0, 0, small.width, small.height);
    const encode = (type: string) => new Promise<Blob | null>((resolve) => small.toBlob(resolve, type, 0.86));
    blob = (await encode('image/webp')) ?? (await encode('image/png'));
  } finally {
    bitmap.close();
  }
  if (!blob) throw new SheetError('This browser could not compress the image.');

  const record: Stored = {
    id: `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    name: details.name?.trim().slice(0, 48) || 'My pet',
    description: details.description?.trim().slice(0, 280) || undefined,
    frame,
    cols: COLS,
    rowCount,
    rows,
    data: await blob.arrayBuffer(),
    type: blob.type,
    addedAt: Date.now(),
  };
  try {
    await withStore('readwrite', async (s) => {
      // counted in the same transaction as the write, so two tabs cannot both take the last place
      if ((await request(s.count())) >= MAX_PETS) throw new SheetError(LIMIT_MESSAGE);
      await request(s.put(record));
    });
  } catch (err) {
    if (err instanceof SheetError) throw err;
    throw new SheetError('The pet could not be saved. This browser may be out of storage space.');
  }
  changed();
  return toPet(record);
}

export async function renameCustomPet(id: string, name: string) {
  const next = name.trim().slice(0, 48);
  if (!next) return;
  await withStore('readwrite', async (s) => {
    const record = (await request(s.get(id))) as Stored | undefined;
    if (record) await request(s.put({ ...record, name: next }));
  });
  changed();
}

export async function removeCustomPet(id: string) {
  await withStore('readwrite', (s) => request(s.delete(id)));
  const url = urls.get(id);
  if (url) URL.revokeObjectURL(url);
  urls.delete(id);
  changed();
}
