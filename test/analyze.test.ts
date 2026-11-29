import { describe, expect, it } from 'vitest';
import { analyzeSheet, SheetError } from '../src/core/analyze';

const FW = 192,
  FH = 208;

/** Builds a transparent sheet and fills the first `frames[row]` frames of each row. */
function sheet(rowCount: number, frames: number[]) {
  const width = 8 * FW,
    height = rowCount * FH;
  const data = new Uint8ClampedArray(width * height * 4);
  frames.forEach((n, row) => {
    for (let c = 0; c < n; c++)
      for (let y = row * FH + 40; y < row * FH + 140; y++)
        for (let x = c * FW + 40; x < c * FW + 140; x++) data[(y * width + x) * 4 + 3] = 255;
  });
  return { data, width, height };
}

describe('analyzeSheet', () => {
  it('counts filled frames per row on a v1 sheet', () => {
    const rows = analyzeSheet(sheet(9, [6, 8, 8, 4, 5, 6, 6, 8, 6]));
    expect(rows.idle).toEqual({ row: 0, frames: 6 });
    expect(rows.wave).toEqual({ row: 3, frames: 4 });
    expect(rows.review).toEqual({ row: 8, frames: 6 });
  });

  it('accepts a v2 sheet with 11 rows and names only the first nine', () => {
    const rows = analyzeSheet(sheet(11, [6, 8, 8, 4, 5, 6, 6, 8, 6, 3, 3]));
    expect(Object.keys(rows)).toHaveLength(9);
  });

  it('leaves the neutral pose of a v2 sheet out of the idle loop', () => {
    expect(analyzeSheet(sheet(11, [7, 8, 8, 4, 5, 8, 6, 6, 6])).idle.frames).toBe(6);
    expect(analyzeSheet(sheet(9, [7, 8, 8, 4, 5, 8, 6, 6, 6])).idle.frames).toBe(7);
  });

  it('never reports fewer than one frame', () => {
    const rows = analyzeSheet(sheet(9, [6, 8, 8, 0, 5, 6, 6, 8, 6]));
    expect(rows.wave.frames).toBe(1);
  });

  it('rejects the wrong size with a readable message', () => {
    const bad = { data: new Uint8ClampedArray(100 * 100 * 4), width: 100, height: 100 };
    expect(() => analyzeSheet(bad)).toThrow(SheetError);
    expect(() => analyzeSheet(bad)).toThrow(/1536 by 1872/);
  });

  it('rejects an empty sheet', () => {
    expect(() => analyzeSheet(sheet(9, []))).toThrow(/empty/);
  });
});
