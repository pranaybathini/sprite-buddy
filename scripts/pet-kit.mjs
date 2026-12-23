/**
 * The drawing kit for the sample pets (Codex pet format: pet.json + a 1536x2288 version 2 sheet).
 * Every frame is one small SVG built from a pose, so a new animation is a new function from time
 * to pose, and a new character is a colour set plus its ears, crown and tail (see make-sample-pet.mjs).
 */
import sharp from 'sharp';
import fs from 'node:fs';

const FW = 192;
const FH = 208;
const COLS = 8;
const TAU = Math.PI * 2;
const EYE = '#0b1f24';

const sin = (t, turns = 1) => Math.sin(t * TAU * turns);
const hump = (t) => Math.abs(sin(t, 0.5));

const star = (x, y, r, fill = '#fde68a') =>
  `<path d="M ${x} ${y - r} Q ${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y} Q ${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r} Q ${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y} Q ${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r} Z" fill="${fill}" stroke="#d97706" stroke-width="1.5" stroke-linejoin="round"/>`;

/** Large glossy eyes: a tall iris with two highlights, a thick upper lash and a small flick at the outer corner. */
function animeEyes({ eye = 'open', look = 0, lookY = 0 }) {
  const at = (side) => {
    const x = side * 23 + look * 0.45;
    const y = -63 + lookY * 0.45;
    const lash = (ry) =>
      `<path d="M ${x - 12.5} ${y - ry * 0.3} Q ${x} ${y - ry - 4} ${x + 12.5} ${y - ry * 0.3}" stroke="${EYE}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <path d="M ${x + side * 12} ${y - ry * 0.32} l ${side * 5.5} -3.5" stroke="${EYE}" stroke-width="3.4" stroke-linecap="round"/>`;
    if (eye === 'blink')
      return `<path d="M ${x - 12} ${y} Q ${x} ${y + 8} ${x + 12} ${y}" stroke="${EYE}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M ${x + side * 11} ${y + 1} l ${side * 5} -3" stroke="${EYE}" stroke-width="3.2" stroke-linecap="round"/>`;
    if (eye === 'happy')
      return `<path d="M ${x - 12} ${y + 6} Q ${x} ${y - 10} ${x + 12} ${y + 6}" stroke="${EYE}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M ${x + side * 11} ${y + 1} l ${side * 5} -3" stroke="${EYE}" stroke-width="3.2" stroke-linecap="round"/>`;
    if (eye === 'x')
      return `<path d="M ${x - 7} ${y - 7} L ${x + 7} ${y + 7} M ${x + 7} ${y - 7} L ${x - 7} ${y + 7}" stroke="${EYE}" stroke-width="4" stroke-linecap="round"/>`;
    const ry = eye === 'squint' ? 9 : 16;
    return `<ellipse cx="${x}" cy="${y}" rx="11.5" ry="${ry}" fill="url(#iris)" stroke="${EYE}" stroke-width="2"/>
      <ellipse cx="${x + look * 0.12}" cy="${y + 1.5}" rx="6" ry="${ry * 0.58}" fill="${EYE}" opacity=".9"/>
      <ellipse cx="${x - 3.8}" cy="${y - ry * 0.42}" rx="4.6" ry="${ry * 0.3}" fill="#fff"/>
      <circle cx="${x + 5}" cy="${y + ry * 0.45}" r="2.2" fill="#fff" opacity=".92"/>${lash(ry)}`;
  };
  return at(-1) + at(1);
}

function eyes(pose, c) {
  if (c?.iris) return animeEyes(pose);
  const { eye = 'open', look = 0, lookY = 0 } = pose;
  const at = (x) => {
    const lx = x + look * 0.55;
    const ly = -66 + lookY * 0.55;
    if (eye === 'blink')
      return `<path d="M ${lx - 8} ${ly + 1} Q ${lx} ${ly + 7} ${lx + 8} ${ly + 1}" stroke="${EYE}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    if (eye === 'happy')
      return `<path d="M ${lx - 8} ${ly + 4} Q ${lx} ${ly - 7} ${lx + 8} ${ly + 4}" stroke="${EYE}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    if (eye === 'x')
      return `<path d="M ${lx - 6} ${ly - 6} L ${lx + 6} ${ly + 6} M ${lx + 6} ${ly - 6} L ${lx - 6} ${ly + 6}" stroke="${EYE}" stroke-width="3.6" stroke-linecap="round"/>`;
    const squint = eye === 'squint';
    return `<ellipse cx="${lx}" cy="${ly}" rx="8.5" ry="${squint ? 6 : 10.5}" fill="${EYE}"/>
      <circle cx="${lx + 2.6}" cy="${ly - (squint ? 1.5 : 3.5)}" r="3.2" fill="#fff"/><circle cx="${lx - 2.8}" cy="${ly + 3.4}" r="1.5" fill="#fff" opacity=".85"/>`;
  };
  return at(-21) + at(21);
}

function mouth(kind) {
  const base = { y: -48 };
  switch (kind) {
    case 'open':
      return `<path d="M -10 ${base.y - 3} Q 0 ${base.y + 16} 10 ${base.y - 3} Z" fill="#7f1d1d" stroke="${EYE}" stroke-width="3" stroke-linejoin="round"/><path d="M -5 ${base.y + 7} Q 0 ${base.y + 3} 5 ${base.y + 7} Q 0 ${base.y + 11} -5 ${base.y + 7} Z" fill="#fb7185"/>`;
    case 'o':
      return `<ellipse cx="0" cy="${base.y + 2}" rx="4.5" ry="5.5" fill="#7f1d1d" stroke="${EYE}" stroke-width="2.6"/>`;
    case 'frown':
      return `<path d="M -9 ${base.y + 6} Q 0 ${base.y - 4} 9 ${base.y + 6}" stroke="${EYE}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    case 'flat':
      return `<path d="M -7 ${base.y + 2} L 7 ${base.y + 2}" stroke="${EYE}" stroke-width="3.4" stroke-linecap="round"/>`;
    default:
      return `<path d="M -9 ${base.y - 1} Q 0 ${base.y + 10} 9 ${base.y - 1}" stroke="${EYE}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
}

function arm(side, angle, c) {
  // pivots at the shoulder; 0 hangs down and slightly out, positive swings it away from the body
  const x = side * 50;
  return `<g transform="translate(${x} -50) rotate(${-side * angle})">
    <ellipse cx="${side * 7}" cy="12" rx="10" ry="16" transform="rotate(${side * -14} ${side * 7} 12)" fill="${c.limb}" stroke="${c.ink}" stroke-width="3.5"/></g>`;
}

function foot(side, lift, c) {
  return `<ellipse cx="${side * 23}" cy="${-7 - lift}" rx="17" ry="10" fill="${c.foot}" stroke="${c.ink}" stroke-width="3.5"/>`;
}

function frame(pose, flip, c) {
  const {
    dx = 0,
    dy = 0,
    sx = 1,
    sy = 1,
    tilt = 0,
    armL = 8,
    armR = 8,
    footL = 0,
    footR = 0,
    sway = 0,
    mouth: mouthKind = 'smile',
    blush = true,
    extras = '',
    front = '',
    lift = Math.max(footL, footR),
  } = pose;
  const body = `
    <ellipse cx="0" cy="-58" rx="56" ry="51" fill="url(#skin)" stroke="${c.ink}" stroke-width="4"/>
    <ellipse cx="0" cy="-38" rx="31" ry="24" fill="${c.belly}" opacity=".92"/>
    <ellipse cx="-22" cy="-93" rx="17" ry="8" transform="rotate(-24 -22 -93)" fill="#fff" opacity=".38"/>`;
  const cheeks = blush
    ? `<ellipse cx="-36" cy="-52" rx="9" ry="5.5" fill="${c.cheek}" opacity=".75"/><ellipse cx="36" cy="-52" rx="9" ry="5.5" fill="${c.cheek}" opacity=".75"/>`
    : '';
  const face = eyes(pose, c) + cheeks + (c.nose ?? '') + mouth(mouthKind);
  const art = `<ellipse cx="${96 + dx}" cy="188" rx="${46 - Math.min(0, dy) / 3 - lift / 2}" ry="7" fill="#0f172a" opacity="${(0.2 - Math.min(0, dy) / 600).toFixed(2)}"/>
    <g transform="translate(${96 + dx} ${176 + dy}) rotate(${tilt}) scale(${sx} ${sy})">
      ${c.back(pose)}${c.ears()}${foot(-1, footL, c)}${foot(1, footR, c)}${arm(-1, armL, c)}${body}${c.crown(sway)}${face}${arm(1, armR, c)}${front}
    </g>${extras}`;
  const wrapped = flip ? `<g transform="translate(${FW} 0) scale(-1 1)">${art}</g>` : art;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}">
  <defs>${c.iris ? `<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.iris[1]}"/><stop offset=".6" stop-color="${c.iris[0]}"/><stop offset="1" stop-color="${c.iris[2] ?? c.iris[0]}"/></linearGradient>` : ''}<radialGradient id="skin" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${c.skin[0]}"/><stop offset=".55" stop-color="${c.skin[1]}"/><stop offset="1" stop-color="${c.skin[2]}"/></radialGradient></defs>
  ${wrapped}</svg>`;
}

const run = (t, lean) => {
  const s = sin(t);
  return {
    tilt: lean,
    dy: -hump(t * 2) * 14,
    look: Math.sign(lean) * 7,
    mouth: 'open',
    footL: Math.max(0, s) * 13,
    footR: Math.max(0, -s) * 13,
    armL: 14 + s * 38,
    armR: 14 - s * 38,
    sway: -Math.sign(lean) * 10 + s * 4,
    extras: [0, 1, 2]
      .map(
        (i) =>
          `<path d="M ${34 - Math.sign(lean) * 0 - i * 3} ${96 + i * 22} l ${-22 + i * 4} 0" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round" opacity="${0.75 - i * 0.18}"/>`,
      )
      .join(''),
  };
};

// state, frame count, flip, time (0..1) -> pose
const STATES = [
  [
    'idle',
    6,
    false,
    (t, c) => ({
      dy: sin(t) * -2.5,
      sy: 1 + sin(t) * 0.025,
      sx: 1 - sin(t) * 0.015,
      sway: sin(t) * 7,
      armL: 8 + sin(t) * 3,
      armR: 8 - sin(t) * 3,
      eye: c === 4 ? 'blink' : 'open',
    }),
  ],
  ['runRight', 8, false, (t) => run(t, 8)],
  ['runLeft', 8, true, (t) => run(t, 8)],
  [
    'wave',
    4,
    false,
    (t, c) => ({
      tilt: -3 + sin(t) * 2,
      armR: 150 + sin(t) * 24,
      mouth: 'open',
      eye: c % 2 ? 'happy' : 'open',
      dy: -Math.abs(sin(t, 2)) * 3,
      sway: sin(t, 1) * 9,
    }),
  ],
  [
    'jump',
    5,
    false,
    (t, c) => {
      const p = [
        { sy: 0.86, sx: 1.1, dy: 0, armL: 30, armR: 30 },
        { sy: 1.1, sx: 0.93, dy: -12, armL: 120, armR: 120, footL: 6, footR: 6 },
        { sy: 1.03, sx: 0.98, dy: -24, armL: 140, armR: 140, footL: 10, footR: 10 },
        { sy: 1.07, sx: 0.95, dy: -14, armL: 100, armR: 100, footL: 8, footR: 8 },
        { sy: 0.88, sx: 1.12, dy: 0, armL: 40, armR: 40 },
      ][c];
      const dust =
        c === 4
          ? `<g opacity=".8"><circle cx="40" cy="184" r="6" fill="#e2e8f0"/><circle cx="152" cy="184" r="6" fill="#e2e8f0"/><circle cx="30" cy="176" r="4" fill="#e2e8f0"/><circle cx="162" cy="176" r="4" fill="#e2e8f0"/></g>`
          : '';
      return { ...p, mouth: 'open', eye: c === 0 || c === 4 ? 'squint' : 'open', sway: -p.dy / 3, extras: dust };
    },
  ],
  [
    'failed',
    8,
    false,
    (t) => ({
      tilt: sin(t) * 5,
      sy: 0.93,
      sx: 1.04,
      dy: 3,
      eye: 'x',
      mouth: 'frown',
      armL: 20,
      armR: 20,
      blush: false,
      sway: -22 + sin(t) * 4,
      extras:
        [0, 1, 2]
          .map((i) => star(96 + Math.cos(t * TAU + (i * TAU) / 3) * 42, 36 + Math.sin(t * TAU + (i * TAU) / 3) * 8, 7))
          .join('') +
        `<path d="M 150 70 q 8 14 0 20 q -8 -6 0 -20 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/>`,
    }),
  ],
  [
    'waiting',
    6,
    false,
    (t, c) => ({
      look: sin(t) * 9,
      lookY: 1,
      eye: c === 5 ? 'blink' : 'open',
      mouth: 'flat',
      tilt: sin(t) * 3,
      footR: Math.max(0, sin(t, 2)) * 7,
      armL: 6,
      armR: 6,
      sway: sin(t) * 8,
      extras: `<g fill="#64748b">${[0, 1, 2]
        .filter((i) => i <= c % 4)
        .map((i) => `<circle cx="${136 + i * 12}" cy="48" r="4.5"/>`)
        .join('')}</g>`,
    }),
  ],
  [
    'running',
    6,
    false,
    (t) => {
      const s = sin(t);
      return {
        dy: -hump(t * 2) * 5,
        lookY: 4,
        mouth: 'flat',
        eye: 'squint',
        armL: 60 + s * 30,
        armR: 60 - s * 30,
        sway: s * 8,
        tilt: s * 2,
        extras: [0, 1]
          .map((i) =>
            star(
              96 + Math.cos(t * TAU + i * Math.PI) * 58,
              30 + Math.sin(t * TAU + i * Math.PI) * 9,
              6.5,
              i ? '#a5f3fc' : '#fde68a',
            ),
          )
          .join(''),
      };
    },
  ],
  [
    'review',
    6,
    false,
    (t) => ({
      look: 6,
      lookY: 1,
      mouth: 'o',
      dy: sin(t) * -2,
      sway: sin(t) * 5,
      armR: 8,
      tilt: 2,
      front: `<g transform="translate(${sin(t) * 2} 0)"><circle cx="23" cy="-66" r="21" fill="#e0f2fe" fill-opacity=".45" stroke="#f59e0b" stroke-width="5"/>
      <ellipse cx="25" cy="-65" rx="11" ry="13.5" fill="${EYE}"/><circle cx="29" cy="-70" r="4.2" fill="#fff"/>
      <path d="M 37 -51 L 56 -30" stroke="#b45309" stroke-width="7" stroke-linecap="round"/></g>`,
    }),
  ],
];

// rows 9 and 10: sixteen directions, clockwise from straight up
const LOOKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8;
  return {
    look: Math.sin(a) * 9,
    lookY: -Math.cos(a) * 8,
    tilt: Math.sin(a) * 4,
    dx: Math.sin(a) * 2,
    sway: Math.sin(a) * 8,
  };
});

/** Draws a character's sheet and pet.json into `assets/<id>/`. */
export async function drawPet(character, outDir = new URL('../assets/', import.meta.url)) {
  const layers = [];
  LOOKS.forEach((pose, i) =>
    layers.push({
      input: Buffer.from(frame(pose, false, character)),
      left: (i % COLS) * FW,
      top: (STATES.length + Math.floor(i / COLS)) * FH,
    }),
  );
  STATES.forEach(([, n, flip, motion], row) => {
    for (let c = 0; c < n; c++)
      layers.push({ input: Buffer.from(frame(motion(c / n, c), flip, character)), left: c * FW, top: row * FH });
  });

  const out = new URL(`${character.id}/`, outDir);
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
        id: character.id,
        displayName: character.displayName,
        description: character.description,
        spriteVersionNumber: 2,
        spritesheetPath: 'spritesheet.webp',
        frameCounts: STATES.map(([, n]) => n),
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`wrote ${character.id}`);
}
