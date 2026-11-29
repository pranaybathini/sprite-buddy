/**
 * Generates "Blip", an original sample pet in the Codex pet format (pet.json + 1536x2288 version 2 sheet),
 * so the demo and tests never depend on anyone else's characters.
 *   npm run sample   ->  assets/blip/{pet.json,spritesheet.webp}
 */
import sharp from 'sharp';
import fs from 'node:fs';

const FW = 192,
  FH = 208,
  COLS = 8;
// state, frame count, motion(t in 0..1) -> {dx, dy, squash, tilt, eyes}
const STATES = [
  ['idle', 6, (t) => ({ dy: Math.sin(t * Math.PI * 2) * -4, sq: 1 + Math.sin(t * Math.PI * 2) * 0.04 })],
  ['runRight', 8, (t) => ({ dy: -Math.abs(Math.sin(t * Math.PI * 2)) * 14, tilt: 8, dx: 6 })],
  ['runLeft', 8, (t) => ({ dy: -Math.abs(Math.sin(t * Math.PI * 2)) * 14, tilt: -8, dx: -6 })],
  ['wave', 4, (t) => ({ arm: Math.sin(t * Math.PI * 2) * 30 })],
  ['jump', 5, (t) => ({ dy: -Math.sin(t * Math.PI) * 50, sq: 1 + Math.sin(t * Math.PI) * 0.1 })],
  ['failed', 8, (t) => ({ tilt: Math.sin(t * Math.PI * 2) * 4, sad: true, dy: 8 })],
  ['waiting', 6, (t) => ({ look: Math.sin(t * Math.PI * 2) * 6 })],
  ['running', 6, (t) => ({ dy: -Math.abs(Math.sin(t * Math.PI * 2)) * 8, dx: Math.sin(t * Math.PI * 2) * 10 })],
  ['review', 6, (t) => ({ look: 5, dy: Math.sin(t * Math.PI * 2) * -2, glass: true })],
];

function frame(m) {
  const { dx = 0, dy = 0, sq = 1, tilt = 0, arm = 0, look = 0, lookY = 0, sad = false, glass = false } = m;
  const cx = FW / 2 + dx,
    cy = 118 + dy;
  const rx = 52 / sq,
    ry = 56 * sq;
  const eyeY = cy - 8 + lookY * 0.6,
    ex = 18,
    pupil = look;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}">
  <ellipse cx="${FW / 2}" cy="188" rx="${40 - Math.min(0, dy) / 3}" ry="7" fill="#0f172a" opacity=".18"/>
  <g transform="rotate(${tilt} ${cx} ${cy + ry})">
    <g transform="rotate(${-40 + arm} ${cx + rx - 4} ${cy})"><ellipse cx="${cx + rx + 6}" cy="${cy}" rx="14" ry="9" fill="#6366f1"/></g>
    <ellipse cx="${cx - rx - 2}" cy="${cy + 8}" rx="13" ry="9" fill="#6366f1"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#818cf8"/>
    <ellipse cx="${cx - 14}" cy="${cy - 28}" rx="16" ry="9" fill="#fff" opacity=".28"/>
    <circle cx="${cx - ex}" cy="${eyeY}" r="11" fill="#fff"/><circle cx="${cx + ex}" cy="${eyeY}" r="11" fill="#fff"/>
    <circle cx="${cx - ex + pupil}" cy="${eyeY + lookY + (sad ? 3 : 0)}" r="5.5" fill="#1e1b4b"/><circle cx="${cx + ex + pupil}" cy="${eyeY + lookY + (sad ? 3 : 0)}" r="5.5" fill="#1e1b4b"/>
    <path d="M ${cx - 10} ${cy + 20} q 10 ${sad ? -9 : 10} 20 0" stroke="#1e1b4b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${glass ? `<circle cx="${cx + ex}" cy="${eyeY}" r="17" fill="none" stroke="#fbbf24" stroke-width="4"/><path d="M ${cx + ex + 12} ${eyeY + 12} l 14 14" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>` : ''}
  </g></svg>`;
}

// rows 9 and 10: sixteen directions, clockwise from straight up
const LOOKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8;
  return { look: Math.sin(a) * 6, lookY: -Math.cos(a) * 5, tilt: Math.sin(a) * 4 };
});

const layers = [];
LOOKS.forEach((m, i) =>
  layers.push({
    input: Buffer.from(frame(m)),
    left: (i % COLS) * FW,
    top: (STATES.length + Math.floor(i / COLS)) * FH,
  }),
);
STATES.forEach(([, n, motion], row) => {
  for (let c = 0; c < n; c++) layers.push({ input: Buffer.from(frame(motion(c / n))), left: c * FW, top: row * FH });
});
const out = new URL('../assets/blip/', import.meta.url);
fs.mkdirSync(out, { recursive: true });
await sharp({
  create: {
    width: COLS * FW,
    height: (STATES.length + 2) * FH,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(layers)
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile(new URL('spritesheet.webp', out).pathname);
fs.writeFileSync(
  new URL('pet.json', out),
  JSON.stringify(
    {
      id: 'blip',
      displayName: 'Blip',
      description: 'An original sample pet that ships with sprite-buddy.',
      spriteVersionNumber: 2,
      spritesheetPath: 'spritesheet.webp',
      frameCounts: STATES.map(([, n]) => n),
    },
    null,
    2,
  ) + '\n',
);
console.log('wrote assets/blip');
