/** Turns a character's frames into a pet folder: a 1536x2288 version 2 spritesheet and its pet.json. */
import sharp from 'sharp';
import fs from 'node:fs';

export const FRAME_WIDTH = 192;
export const FRAME_HEIGHT = 208;
const COLUMNS = 8;
/** The last two rows hold the sixteen looking directions, not an animation. */
const LOOK_ROWS = 2;

/**
 * Writes `<outDir>/<id>/{pet.json,spritesheet.webp}`. `rows` holds the images of each row, top to bottom, as
 * SVG text or as image buffers of one frame.
 */
export async function writePet({ id, displayName, description }, rows, outDir, webp) {
  const out = new URL(`${id}/`, outDir);
  fs.mkdirSync(out, { recursive: true });
  await sharp({
    create: {
      width: COLUMNS * FRAME_WIDTH,
      height: rows.length * FRAME_HEIGHT,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(
      rows.flatMap((frames, row) =>
        frames.map((frame, column) => ({
          input: Buffer.from(frame),
          left: column * FRAME_WIDTH,
          top: row * FRAME_HEIGHT,
        })),
      ),
    )
    .webp(webp)
    .toFile(new URL('spritesheet.webp', out).pathname);
  const pet = {
    id,
    displayName,
    description,
    spriteVersionNumber: 2,
    spritesheetPath: 'spritesheet.webp',
    frameCounts: rows.slice(0, -LOOK_ROWS).map((frames) => frames.length),
  };
  fs.writeFileSync(new URL('pet.json', out), JSON.stringify(pet, null, 2) + '\n');
  console.log(`wrote ${id}`);
}
