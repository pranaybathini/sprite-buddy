import { COLS, FRAME, PET_STATES, ROWS_V1, ROWS_V2, type Pet } from './types';

export interface RawImage {
  /** RGBA bytes, 4 per pixel. */
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
}

/** Reasons a pet is rejected. The message is meant to be shown to a person. */
export class SheetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SheetError';
  }
}

/** Returns the number of rows in a full-size sheet, or throws when the size is wrong. */
export function sheetRowCount(width: number, height: number): number {
  const sheetW = COLS * FRAME.w;
  const rows = height / FRAME.h;
  if (width !== sheetW || (rows !== ROWS_V1 && rows !== ROWS_V2)) {
    throw new SheetError(
      `A pet spritesheet is ${sheetW} by ${ROWS_V1 * FRAME.h} pixels (or ${sheetW} by ${ROWS_V2 * FRAME.h} for version 2) and this one is ${width} by ${height}.`,
    );
  }
  return rows;
}

/** A frame counts as filled when enough sampled pixels are visible. */
function filled(img: RawImage, col: number, row: number) {
  let n = 0;
  for (let y = row * FRAME.h; y < (row + 1) * FRAME.h; y += 4) {
    for (let x = col * FRAME.w; x < (col + 1) * FRAME.w; x += 4) {
      if (img.data[(y * img.width + x) * 4 + 3] > 40 && ++n > 30) return true;
    }
  }
  return false;
}

/** Turns nine frame counts into the row table a pet carries. */
export function rowsFromCounts(counts: readonly number[]): Pet['rows'] {
  const rows = {} as Pet['rows'];
  PET_STATES.forEach((state, row) => {
    rows[state] = { row, frames: Math.min(COLS, Math.max(1, Math.floor(counts[row]) || 1)) };
  });
  return rows;
}

/**
 * Counts the filled frames in every animation row of a full-size sheet.
 * Pure function over RGBA bytes, so it runs in the browser (canvas) and in Node (sharp).
 */
export function analyzeSheet(img: RawImage): Pet['rows'] {
  const rowCount = sheetRowCount(img.width, img.height);
  const counts = PET_STATES.map((_, row) => {
    let frames = 0;
    while (frames < COLS && filled(img, frames, row)) frames++;
    return frames;
  });
  // many version 2 sheets keep a neutral front pose after the six idle frames; it is not part of the loop
  if (rowCount === ROWS_V2 && counts[0] === 7) counts[0] = 6;
  if (counts[0] < 2 && counts[1] < 2) {
    throw new SheetError('This sheet looks empty because the first rows have no pet frames in them.');
  }
  return rowsFromCounts(counts);
}
