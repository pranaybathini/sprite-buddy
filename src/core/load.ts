import { analyzeSheet, rowsFromCounts, SheetError, sheetRowCount } from './analyze';
import { COLS, FRAME, PET_STATES, ROWS_V1, ROWS_V2, type Pet, type PetManifest } from './types';

/** One entry of a pet list. The sheet is only fetched when the pet is loaded. */
export interface PetEntry {
  id: string;
  name: string;
  /** Pet folder or pet.json URL. */
  src: string;
}

const pageUrl = () => (typeof location !== 'undefined' ? location.href : 'http://localhost/');
const isJson = (url: URL) => /\.json$/i.test(url.pathname);
const text = (value: unknown, max: number) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined);

/** Treats a URL without a .json ending as a folder. */
function asBase(src: string, base = pageUrl()) {
  const url = new URL(src, base);
  if (!isJson(url) && !url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

const manifestUrl = (src: string) => {
  const url = asBase(src);
  return isJson(url) ? url.href : new URL('pet.json', url).href;
};

async function fetchJson(url: string): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new SheetError(`Could not reach ${url}.`);
  }
  if (!res.ok) throw new SheetError(`Could not fetch ${url} (${res.status}).`);
  const body: unknown = await res.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new SheetError(`${url} is not valid JSON.`);
  return body as Record<string, unknown>;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  try {
    await img.decode();
  } catch {
    throw new SheetError(`Could not load the spritesheet at ${src}.`);
  }
  return img;
}

/** Reads the sheet on a canvas to find its size and the frames in each row. */
async function measure(sheet: string): Promise<Pick<Pet, 'rows' | 'rowCount'>> {
  const img = await loadImage(sheet);
  const rowCount = sheetRowCount(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new SheetError('This browser cannot process images.');
  ctx.drawImage(img, 0, 0);
  // pass ImageData itself: spreading it would drop width and height, which live on its prototype
  return { rows: analyzeSheet(ctx.getImageData(0, 0, canvas.width, canvas.height)), rowCount };
}

/**
 * Loads a pet from its folder (`<url>/pet.json` plus the spritesheet) or from a pet.json URL.
 * When pet.json lists `frameCounts` the pixels are never read.
 */
export async function loadPet(src: string): Promise<Pet> {
  const jsonUrl = manifestUrl(src);
  const meta = (await fetchJson(jsonUrl)) as PetManifest;
  const sheet = new URL(text(meta.spritesheetPath, 2048) ?? 'spritesheet.webp', jsonUrl).href;
  const counts = meta.frameCounts;
  const known = Array.isArray(counts) && counts.length === PET_STATES.length && counts.every((n) => Number.isInteger(n) && n > 0 && n <= COLS);
  const version = meta.spriteVersionNumber;
  // without a declared version the row count is unknown, so the image has to be read
  const shape = known && (version === 1 || version === 2)
    ? { rows: rowsFromCounts(counts), rowCount: version === 2 ? ROWS_V2 : ROWS_V1 }
    : await measure(sheet);
  const id = text(meta.id, 64) ?? decodeURIComponent(jsonUrl.split('/').slice(-2, -1)[0] || 'pet');
  return {
    id,
    name: text(meta.displayName, 48) ?? text(meta.name, 48) ?? id,
    description: text(meta.description, 280),
    sheet,
    frame: { ...FRAME },
    cols: COLS,
    ...shape,
  };
}

/**
 * Reads a pet list (`index.json` with a `pets` array, as written by `sprite-buddy add`).
 * A pet folder or pet.json URL becomes a list of one.
 */
export async function loadPetList(src: string): Promise<PetEntry[]> {
  if (!/(^|\/)index\.json$/i.test(asBase(src).pathname)) {
    const pet = await loadPet(src);
    return [{ id: pet.id, name: pet.name, src }];
  }
  const url = asBase(src).href;
  const { pets } = await fetchJson(url);
  if (!Array.isArray(pets)) throw new SheetError(`${url} needs a "pets" array.`);
  return pets.flatMap((p: unknown) => {
    const entry = (p ?? {}) as Record<string, unknown>;
    const id = text(entry.id, 64);
    if (!id) return [];
    return [{ id, name: text(entry.name, 48) ?? id, src: asBase(text(entry.path, 2048) ?? `${encodeURIComponent(id)}/`, url).href }];
  });
}
