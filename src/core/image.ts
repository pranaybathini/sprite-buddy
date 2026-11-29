import { SheetError } from './analyze';

export interface ImageInfo {
  type: 'png' | 'webp';
  width: number;
  height: number;
}

/** How many bytes from the start of a file `imageInfo` needs. */
export const HEADER_BYTES = 32;

/**
 * Reads the size of a PNG or WebP from its header. Checking this first means an image that
 * claims to be enormous is refused before anything tries to decode it.
 */
export function imageInfo(bytes: Uint8Array): ImageInfo {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (from: number) => String.fromCharCode(...bytes.subarray(from, from + 4));
  const u24 = (at: number) => view.getUint16(at, true) | (view.getUint8(at + 2) << 16);

  if (bytes.length >= 24 && view.getUint32(0) === 0x89504e47 && tag(12) === 'IHDR') {
    return { type: 'png', width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (bytes.length >= 30 && tag(0) === 'RIFF' && tag(8) === 'WEBP') {
    const chunk = tag(12);
    if (chunk === 'VP8X') return { type: 'webp', width: u24(24) + 1, height: u24(27) + 1 };
    if (chunk === 'VP8L' && bytes[20] === 0x2f) {
      const bits = view.getUint32(21, true);
      return { type: 'webp', width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8 ') {
      return { type: 'webp', width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
  }
  throw new SheetError('The spritesheet is not a PNG or WebP image.');
}
