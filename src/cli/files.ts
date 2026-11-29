import fs from 'node:fs';
import path from 'node:path';
import { SheetError } from '../core/analyze';

export const MAX_SHEET_BYTES = 20 * 1024 * 1024;
const MAX_JSON_BYTES = 1024 * 1024;

/** True when `child` is `parent` or sits inside it. */
export function isInside(parent: string, child: string) {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel));
}

/** Resolves a file named by an untrusted pet.json, refusing anything outside the pet folder. */
export function fileInFolder(folder: string, name: string) {
  const target = path.resolve(folder, name);
  const outside = new SheetError(`pet.json points outside the pet folder: ${JSON.stringify(name)}`);
  if (!isInside(path.resolve(folder), target)) throw outside;
  if (!fs.existsSync(target)) throw new SheetError(`File not found: ${target}`);
  // a symlink inside the folder must not lead out of it
  if (!isInside(fs.realpathSync(folder), fs.realpathSync(target))) throw outside;
  if (!fs.statSync(target).isFile()) throw new SheetError(`Not a file: ${target}`);
  return target;
}

/* Both patterns name control characters on purpose. */
/* eslint-disable no-control-regex */
const CONTROLS =
  /[\u0000-\u001f\u007f-\u009f\u061c\u00ad\u200b-\u200f\u2060-\u2064\ufeff\u{e0000}-\u{e007f}\u2028\u2029\u202a-\u202e\u2066-\u2069]+/gu;
// the same, without the line feed
const CONTROLS_KEEPING_LINES =
  /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u061c\u00ad\u200b-\u200f\u2060-\u2064\ufeff\u{e0000}-\u{e007f}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu;
/* eslint-enable no-control-regex */

/** Removes control characters, so text from a downloaded file cannot drive the terminal. */
export function printable(text: string) {
  return text.replace(CONTROLS, ' ').trim();
}

/** Like `printable`, but keeps line breaks, so an error with a stack stays readable. */
export function stripControls(text: string) {
  return text.replace(CONTROLS_KEEPING_LINES, '');
}

/** Names Windows keeps for devices, which cannot be used for a folder. */
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/;

function trimDashes(text: string) {
  let start = 0;
  let end = text.length;
  while (start < end && text[start] === '-') start++;
  while (end > start && text[end - 1] === '-') end--;
  return text.slice(start, end);
}

/** A folder name that is safe on every system and in a URL. */
export function safeId(...candidates: unknown[]) {
  for (const raw of candidates) {
    if (typeof raw !== 'string') continue;
    // cut first and trim by hand: a regular expression for trailing dashes is slow on a long run of them
    const id = trimDashes(
      raw
        .slice(0, 1024)
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-'),
    ).slice(0, 64);
    if (id) return RESERVED.test(id) ? `pet-${id}` : id;
  }
  return 'pet';
}

export function readJson(file: string): Record<string, unknown> {
  if (fs.statSync(file).size > MAX_JSON_BYTES) throw new SheetError(`${file} is too large.`);
  try {
    const body: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    /* reported below */
  }
  throw new SheetError(`${file} is not a JSON object.`);
}

/** Refuses to write through a symlink that leaves the project. */
export function assertWritable(root: string, target: string) {
  let existing = path.resolve(target);
  while (!fs.existsSync(existing)) existing = path.dirname(existing);
  const isLink = fs.lstatSync(path.resolve(target), { throwIfNoEntry: false })?.isSymbolicLink();
  if (
    isLink ||
    (isInside(path.resolve(root), existing) && !isInside(fs.realpathSync(root), fs.realpathSync(existing)))
  ) {
    throw new SheetError(`Refusing to write through a link: ${target}`);
  }
}
