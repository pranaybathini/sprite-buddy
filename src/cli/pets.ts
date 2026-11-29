import fs from 'node:fs';
import path from 'node:path';
import { analyzeSheet, SheetError, sheetRowCount } from '../core/analyze';
import { COLS, PET_STATES, type Pet } from '../core/types';
import { MAX_SHEET_BYTES } from '../core/limits';
import { assertWritable, fileInFolder, printable, readJson, safeId } from './files';
import { imageInfo } from '../core/image';
import { parseLines, type Lines } from '../core/paths';

interface SharpImage {
  ensureAlpha(): SharpImage;
  raw(): SharpImage;
  webp(options: { quality: number; alphaQuality: number; effort: number }): SharpImage;
  toBuffer(): Promise<Buffer>;
  toBuffer(options: { resolveWithObject: true }): Promise<{ data: Buffer; info: { width: number; height: number } }>;
}
/** The part of `sharp` this tool uses. */
export type Sharp = (input: Buffer) => SharpImage;

/** `sharp` is optional. It adds optimising and frame counting when the project has it. */
export async function findSharp(): Promise<Sharp | null> {
  try {
    const name: string = 'sharp';
    return ((await import(name)) as { default: Sharp }).default;
  } catch {
    return null;
  }
}

/** The speech lines a pet folder brings, cleaned the same way the browser cleans them. */
function readLines(folder: string): Lines | undefined {
  if (!fs.existsSync(path.join(folder, 'lines.json'))) return undefined;
  const lines = parseLines(readJson(fileInFolder(folder, 'lines.json')));
  return Object.keys(lines).length ? lines : undefined;
}

/** Reads and validates an untrusted pet folder. */
export async function readPet(folder: string, sharp: Sharp | null) {
  const metaPath = path.join(folder, 'pet.json');
  if (!fs.existsSync(metaPath)) throw new SheetError(`No pet.json in ${folder}.`);
  const meta = readJson(fileInFolder(folder, 'pet.json'));
  const sheetPath = fileInFolder(
    folder,
    typeof meta.spritesheetPath === 'string' ? meta.spritesheetPath : 'spritesheet.webp',
  );
  if (fs.statSync(sheetPath).size > MAX_SHEET_BYTES) throw new SheetError('The spritesheet is larger than 20 MB.');
  const buffer = fs.readFileSync(sheetPath);
  const info = imageInfo(buffer);
  const rowCount = sheetRowCount(info.width, info.height);
  let rows: Pet['rows'] | undefined;
  if (sharp) {
    const { data, info: raw } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    rows = analyzeSheet({ data, width: raw.width, height: raw.height });
  }
  const id = safeId(meta.id, path.basename(path.resolve(folder)));
  const name = typeof meta.displayName === 'string' ? meta.displayName : typeof meta.name === 'string' ? meta.name : id;
  return { id, name: printable(name).slice(0, 48) || id, meta, buffer, info, rowCount, rows, lines: readLines(folder) };
}

export interface ListEntry {
  id: string;
  name: string;
  path: string;
  /** This pet's speech lines file, relative to the list. */
  lines?: string;
}

export function readList(petsDir: string): ListEntry[] {
  const file = path.join(petsDir, 'index.json');
  if (!fs.existsSync(file)) return [];
  const { pets } = readJson(file);
  if (!Array.isArray(pets)) throw new SheetError(`${file} needs a "pets" array.`);
  return pets.filter((p): p is ListEntry => !!p && typeof p === 'object' && typeof (p as ListEntry).id === 'string');
}

function writeList(root: string, petsDir: string, pets: ListEntry[]) {
  const file = path.join(petsDir, 'index.json');
  assertWritable(root, file);
  fs.writeFileSync(file, JSON.stringify({ pets }, null, 2) + '\n');
}

/** Copies a pet into the site's pets folder and lists it in index.json. */
export async function addPet(
  folder: string,
  opts: { root: string; petsDir: string; force?: boolean; dryRun?: boolean; sharp?: Sharp | null },
) {
  const sharp = opts.sharp === undefined ? await findSharp() : opts.sharp;
  const pet = await readPet(folder, sharp);
  const dir = path.join(opts.petsDir, pet.id);
  const list = readList(opts.petsDir);
  if (fs.existsSync(dir) && !opts.force) throw new SheetError(`${dir} already exists. Use --force to replace it.`);

  let sheet: Buffer = pet.buffer;
  let sheetName = `spritesheet.${pet.info.type}`;
  if (sharp) {
    const optimised: Buffer = await sharp(pet.buffer).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toBuffer();
    if (optimised.length < sheet.length) [sheet, sheetName] = [optimised, 'spritesheet.webp'];
  }
  // without sharp, keep the counts the pet already declares
  const declared = pet.meta.frameCounts;
  const counts = pet.rows
    ? PET_STATES.map((s) => pet.rows![s].frames)
    : Array.isArray(declared) &&
        declared.length === PET_STATES.length &&
        declared.every((n) => Number.isInteger(n) && n > 0 && n <= COLS)
      ? declared
      : undefined;
  const manifest = {
    id: pet.id,
    displayName: pet.name,
    ...(typeof pet.meta.description === 'string' ? { description: pet.meta.description.slice(0, 280) } : {}),
    spriteVersionNumber: pet.rowCount === 11 ? 2 : 1,
    spritesheetPath: sheetName,
    ...(counts ? { frameCounts: counts } : {}),
  };
  if (!opts.dryRun) {
    for (const file of [sheetName, 'pet.json']) assertWritable(opts.root, path.join(dir, file));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, sheetName), sheet);
    fs.writeFileSync(path.join(dir, 'pet.json'), JSON.stringify(manifest, null, 2) + '\n');
    if (pet.lines) {
      assertWritable(opts.root, path.join(dir, 'lines.json'));
      fs.writeFileSync(path.join(dir, 'lines.json'), JSON.stringify(pet.lines, null, 2) + '\n');
    }
    const entry = {
      id: pet.id,
      name: pet.name,
      path: `${pet.id}/`,
      ...(pet.lines ? { lines: `${pet.id}/lines.json` } : {}),
    };
    writeList(opts.root, opts.petsDir, [...list.filter((p) => p.id !== pet.id), entry]);
  }
  return { ...pet, dir, bytes: sheet.length, optimised: !!sharp };
}

/** Removes a listed pet. Only the files this tool writes are deleted. */
export function removePet(id: string, opts: { root: string; petsDir: string }) {
  const list = readList(opts.petsDir);
  if (!list.some((p) => p.id === id) || id !== safeId(id))
    throw new SheetError(`No pet called "${id}" in ${opts.petsDir}.`);
  const dir = path.join(opts.petsDir, id);
  if (fs.existsSync(dir)) {
    assertWritable(opts.root, dir);
    for (const file of ['pet.json', 'spritesheet.webp', 'spritesheet.png', 'lines.json'])
      fs.rmSync(path.join(dir, file), { force: true });
    if (!fs.readdirSync(dir).length) fs.rmdirSync(dir);
  }
  writeList(
    opts.root,
    opts.petsDir,
    list.filter((p) => p.id !== id),
  );
}
