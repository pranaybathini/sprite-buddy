/** The nine animation rows every sheet starts with, in sheet order. */
export const PET_STATES = [
  'idle',
  'runRight',
  'runLeft',
  'wave',
  'jump',
  'failed',
  'waiting',
  'running',
  'review',
] as const;
export type PetState = (typeof PET_STATES)[number];

export interface PetRow {
  /** Row index in the sheet. */
  row: number;
  /** Number of filled frames in that row, 1 to `cols`. */
  frames: number;
}

/** A pet ready to render: a sheet URL plus where each animation lives in it. */
export interface Pet {
  id: string;
  name: string;
  description?: string;
  /** URL of the spritesheet image. */
  sheet: string;
  /** Size of one frame in sheet pixels. */
  frame: { w: number; h: number };
  cols: number;
  /** Rows in the whole sheet: 9, or 11 when it also has look directions. */
  rowCount: number;
  rows: Record<PetState, PetRow>;
}

/** The fields of `pet.json` that are read. Everything else is ignored. */
export interface PetManifest {
  id?: string;
  displayName?: string;
  name?: string;
  description?: string;
  spritesheetPath?: string;
  spriteVersionNumber?: number;
  /** Optional filled-frame count for each of the nine rows. With spriteVersionNumber, skips reading the pixels. */
  frameCounts?: number[];
}

export const FRAME = { w: 192, h: 208 } as const;
export const COLS = 8;
export const ROWS_V1 = 9;
export const ROWS_V2 = 11;

const run = (n: number, ms: number, last: number) => [...Array<number>(n - 1).fill(ms), last];

/** Milliseconds each frame stays on screen, from the Codex pet format. */
export const DURATIONS: Record<PetState, readonly number[]> = {
  idle: [280, 110, 110, 140, 140, 320],
  runRight: run(8, 120, 220),
  runLeft: run(8, 120, 220),
  wave: run(4, 140, 280),
  jump: run(5, 140, 280),
  failed: run(8, 140, 240),
  waiting: run(6, 150, 260),
  running: run(6, 120, 220),
  review: run(6, 150, 280),
};

/** Durations for a row, stretched or trimmed when a sheet has a different frame count. */
export function durationsFor(state: PetState, frames: number): number[] {
  const table = DURATIONS[state];
  if (table.length === frames) return [...table];
  return run(frames, table[1], table[table.length - 1]);
}
