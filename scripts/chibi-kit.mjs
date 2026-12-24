/**
 * The drawing kit for the anime pets: chibi characters with a large head, a small dressed body, arms and
 * legs. The kit owns the face, the poses and the motion. A character brings its own hair, outfit and props
 * (see make-anime-pets.mjs), so no two of them share a silhouette.
 *
 * Coordinates: (0, 0) is the ground between the feet, y goes up as it gets smaller. The chin is at -60 and
 * the top of the hair near -156.
 */
import sharp from 'sharp';
import { FRAME_HEIGHT, FRAME_WIDTH, writePet } from './pet-sheet.mjs';

const TAU = Math.PI * 2;
/** Frames are drawn this many times larger and scaled down, which keeps thin lines crisp. */
const OVERSAMPLE = 4;
const GROUND = 198;

const sin = (t, turns = 1) => Math.sin(t * TAU * turns);
const hump = (t) => Math.abs(sin(t, 0.5));
const n = (value) => Number(value.toFixed(2));

let clips = 0;
/** A cel shaded shape: a flat fill, shading cut to its outline, then the ink line on top. */
export function cel(d, fill, ink, shading = '', width = 2.6) {
  const id = `clip${clips++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${shading}</g><path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
export const flat = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
export const line = (d, ink, width = 2.2, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
/** The same drawing on both sides of the body. `draw` gets -1 for the left of the picture and 1 for the right. */
export const both = (draw) => draw(-1) + draw(1);

export function star(x, y, r, fill = '#ffd84d', ink = '#a15c07') {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.5 : r;
    return `${n(x + Math.cos(a) * d)} ${n(y + Math.sin(a) * d)}`;
  });
  return `<path d="M ${points.join(' L ')} Z" fill="${fill}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
}

const sparkle = (x, y, r, fill = '#ffd84d') =>
  `<path d="M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z" fill="${fill}" stroke="#a15c07" stroke-width="1.2" stroke-linejoin="round"/>`;

const EYE_X = 19.5;
const EYE_Y = -86;

/** One eye. `lid` is how far the upper lid is lowered (0 to 1), `flick` how long the outer lash is. */
function eye(side, pose, c) {
  const { eye: kind = 'open', look = 0, lookY = 0 } = pose;
  const { lid: resting = 0, flick = 1, width: w = 10.5, height: h = 14 } = c.eyes;
  const x = side * EYE_X;
  const y = EYE_Y;
  const out = side;
  const arc = (lift, thick) => line(`M ${x - w} ${y + 3} Q ${x} ${y + 3 - lift} ${x + w} ${y + 3}`, c.lash, thick);
  const outerLash = line(`M ${x + out * w} ${y + 3} l ${out * 4 * flick} -2.5`, c.lash, 2.6);
  if (kind === 'blink') return arc(-9, 3.4) + outerLash;
  if (kind === 'happy') return arc(17, 3.6) + outerLash;
  if (kind === 'dizzy') {
    const turns = Array.from({ length: 27 }, (_, i) => {
      const a = i * 0.62 * out;
      return `${n(x + Math.cos(a) * i * 0.42)} ${n(y + 1 + Math.sin(a) * i * 0.42)}`;
    });
    return line(`M ${turns.join(' L ')}`, c.lash, 2.4);
  }
  if (kind === 'tight')
    return line(`M ${x + out * 8} ${y - 7} L ${x - out * 7} ${y + 1} L ${x + out * 8} ${y + 8}`, c.lash, 3.4);

  const lid = Math.max(resting, kind === 'focus' ? 0.3 : 0);
  const top = y - h + h * 1.5 * lid;
  const white = `M ${x - w} ${y - 2} C ${x - w} ${top - 1} ${x + w} ${top - 1} ${x + w} ${y - 2} C ${x + w} ${y + h * 0.72} ${x + w * 0.62} ${y + h} ${x} ${y + h} C ${x - w * 0.62} ${y + h} ${x - w} ${y + h * 0.72} ${x - w} ${y - 2} Z`;
  const ix = n(x + look * 0.32);
  const iy = n(y + 1 + lookY * 0.3);
  const iris = `<ellipse cx="${ix}" cy="${iy}" rx="${w - 1.4}" ry="${h - 1}" fill="${c.iris[0]}"/>
    <ellipse cx="${ix}" cy="${iy + h * 0.62}" rx="${w * 0.74}" ry="${h * 0.5}" fill="${c.iris[1]}"/>
    <ellipse cx="${ix}" cy="${iy + h * 0.78}" rx="${w * 0.46}" ry="${h * 0.26}" fill="${c.iris[2]}"/>
    <ellipse cx="${ix}" cy="${iy - 0.5}" rx="${w * 0.36}" ry="${h * 0.42}" fill="${c.lash}"/>
    <path d="M ${x - w - 2} ${top - 6} h ${2 * w + 4} v 11 q ${-w - 2} -5 ${-2 * w - 4} 0 Z" fill="${c.lash}" opacity=".28"/>
    <ellipse cx="${ix - w * 0.36}" cy="${iy - h * 0.38}" rx="${w * 0.36}" ry="${h * 0.27}" fill="#fff"/>
    <circle cx="${ix + w * 0.42}" cy="${iy + h * 0.38}" r="${w * 0.17}" fill="#fff"/>`;
  const id = `clip${clips++}`;
  // the upper lash is a filled crescent, thick in the middle and thin at the inner corner
  const from = x - out * (w + 0.5);
  const to = x + out * (w + 1);
  const lash = `<path d="M ${from} ${y - 2} C ${from} ${top - 2.5} ${to} ${top - 3.5} ${to} ${y - 3} L ${to + out * 4.5 * flick} ${y - 6} Q ${to + out} ${top + 2} ${x + out * 3} ${top - 2.6} C ${x - out * 5} ${top - 3.6} ${from - out * 0.5} ${top + 3} ${from} ${y - 2} Z" fill="${c.lash}" stroke="${c.lash}" stroke-width="1.6" stroke-linejoin="round"/>`;
  return `<clipPath id="${id}"><path d="${white}"/></clipPath><path d="${white}" fill="#fff"/><g clip-path="url(#${id})">${iris}</g>
    ${line(`M ${x - w * 0.55} ${y + h - 0.6} Q ${x} ${y + h + 0.8} ${x + w * 0.55} ${y + h - 0.6}`, c.lash, 1.4, 0.7)}${lash}`;
}

function brows({ brow = 'calm' }, c) {
  const y = EYE_Y - 23;
  // inner end, outer end: a worried brow lifts in the middle, a keen one drops there
  const [inner, outer] = { calm: [0, 1], up: [-3, -1], worried: [-3, 4], keen: [4, -1] }[brow];
  return both((s) =>
    line(
      `M ${s * 12} ${y + inner} Q ${s * 20} ${y - 3 + (inner + outer) / 2} ${s * 28} ${y + outer}`,
      c.brow,
      c.browWidth ?? 2,
    ),
  );
}

function mouth(kind, c) {
  const y = -68;
  const inside = '#8f1d3a';
  switch (kind) {
    case 'open':
      return (
        cel(
          `M -7.5 ${y - 2.5} Q 0 ${y} 7.5 ${y - 2.5} Q 6.5 ${y + 8} 0 ${y + 8} Q -6.5 ${y + 8} -7.5 ${y - 2.5} Z`,
          inside,
          c.lash,
          `<ellipse cx="0" cy="${y + 8}" rx="5" ry="4" fill="#ff8fa3"/>`,
          2,
        ) + (c.fang ? flat(`M 2.6 ${y - 1.4} L 6.4 ${y - 2} L 4.8 ${y + 2.4} Z`, '#fff') : '')
      );
    case 'o':
      return `<ellipse cx="0" cy="${y + 1}" rx="2.9" ry="3.6" fill="${inside}" stroke="${c.lash}" stroke-width="1.8"/>`;
    case 'wobble':
      return line(`M -7 ${y + 2} q 1.8 -4 3.5 0 q 1.8 4 3.5 0 q 1.8 -4 3.5 0 q 1.8 4 3.5 0`, c.lash, 2.2);
    case 'flat':
      return line(`M -4 ${y + 1} L 4 ${y + 1}`, c.lash, 2.2);
    default:
      return c.smile(y);
  }
}

const cheeks = (c) =>
  both(
    (s) =>
      `<ellipse cx="${s * 23}" cy="-69.5" rx="5.6" ry="3.6" fill="${c.cheek}" opacity=".62"/>${line(`M ${s * 23 - 2.6} -68.2 l 1.6 -3 M ${s * 23 + 1} -68.2 l 1.6 -3`, c.cheekLine, 1.2, 0.8)}`,
  );

const FACE = 'M -42 -104 C -43 -84 -28 -67 -7 -61 Q 0 -59 7 -61 C 28 -67 43 -84 42 -104 C 42 -146 -42 -146 -42 -104 Z';

function head(pose, c) {
  const { look = 0, lookY = 0, sway = 0, nod = 0, headTilt = 0, mouth: mouthKind = 'smile', blush = true } = pose;
  // the face slides further than the hair, which reads as the head turning; eyes and brows show over the hair
  const facing = `transform="translate(${n(look * 0.46)} ${n(lookY * 0.3)})"`;
  const shade = flat(
    'M -50 -146 H 50 V -98 Q 30 -90 22 -98 Q 8 -88 0 -97 Q -10 -88 -22 -98 Q -32 -90 -50 -98 Z',
    c.skin[1],
  );
  return `<g transform="translate(${n(look * 0.22)} ${nod}) rotate(${n(headTilt)} 0 -62) translate(0 ${n(-62 + 62 * c.headScale)}) scale(${c.headScale})">
    ${cel(FACE, c.skin[0], c.ink, shade)}<g ${facing}>${blush ? cheeks(c) : ''}${mouth(mouthKind, c)}${c.mark ?? ''}</g>
    <g transform="translate(${n(look * 0.12)} 0)">${c.hair(sway)}</g>
    <g ${facing}>${both((s) => eye(s, pose, c))}${brows(pose, c)}</g>${c.hat?.(sway) ?? ''}</g>`;
}

const limb = (x, y, angle, art) => `<g transform="translate(${x} ${y}) rotate(${n(angle)})">${art}</g>`;

function frame(pose, flip, c) {
  const {
    dx = 0,
    dy = 0,
    sx = 1,
    sy = 1,
    tilt = 0,
    legL = 0,
    legR = 0,
    liftL = 0,
    liftR = 0,
    armL = 14,
    armR = 14,
  } = pose;
  const { front = '', extras = '' } = pose;
  // a raised arm passes in front of the hair and stretches past the wide head, a lowered one stays under the chin
  const raised = (angle) => angle > 70;
  const arm = (side, angle) =>
    limb(
      side * (c.shoulder[0] + (raised(angle) ? 5 : 0)),
      c.shoulder[1],
      -side * angle,
      raised(angle) ? `<g transform="scale(1.12 1.5)">${c.arm(side)}</g>` : c.arm(side),
    );
  const lower = (raised(armL) ? '' : arm(-1, armL)) + (raised(armR) ? '' : arm(1, armR));
  const upper = (raised(armL) ? arm(-1, armL) : '') + (raised(armR) ? arm(1, armR) : '');
  const air = Math.min(0, dy);
  const art = `<ellipse cx="${96 + dx}" cy="${GROUND}" rx="${n(36 + air / 2)}" ry="${n(5.5 + air / 12)}" fill="#0f172a" opacity="${n(0.22 + air / 200)}"/>
    <g transform="translate(${n(96 + dx)} ${n(GROUND + dy)}) rotate(${n(tilt)}) scale(${n(sx)} ${n(sy)})">
      ${c.back(pose)}${limb(-c.hip, -24, legL, `<g transform="translate(0 ${-n(liftL)})">${c.leg(-1)}</g>`)}${limb(c.hip, -24, legR, `<g transform="translate(0 ${-n(liftR)})">${c.leg(1)}</g>`)}
      ${c.body(pose)}${lower}${head(pose, c)}${front}${upper}
    </g>${extras}`;
  const wrapped = flip ? `<g transform="translate(${FRAME_WIDTH} 0) scale(-1 1)">${art}</g>` : art;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FRAME_WIDTH * OVERSAMPLE}" height="${FRAME_HEIGHT * OVERSAMPLE}" viewBox="0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}">${wrapped}</svg>`;
}

function run(t) {
  const s = sin(t);
  return {
    tilt: 5,
    dx: -8,
    dy: -hump(t * 2) * 6,
    look: 11,
    mouth: 'open',
    brow: 'keen',
    legL: s * 34,
    legR: -s * 34,
    liftL: Math.max(0, s) * 4,
    liftR: Math.max(0, -s) * 4,
    armL: 34 + s * 34,
    armR: 34 + s * -34,
    sway: 9 + s * 5,
    extras: [0, 1, 2]
      .map((i) => line(`M ${26 - i * 5} ${112 + i * 26} h ${-16 + i * 3}`, '#94a3b8', 3, 0.8 - i * 0.2))
      .join(''),
  };
}

const JUMP = [
  { sy: 0.9, sx: 1.06, armL: 26, armR: 26, eye: 'tight' },
  { sy: 1.02, sx: 0.98, dy: -5, armL: 108, armR: 108, legL: 8, legR: -8 },
  { dy: -9, armL: 122, armR: 122, legL: 20, legR: -20, eye: 'happy' },
  { sy: 1.02, sx: 0.98, dy: -6, armL: 104, armR: 104, legL: 10, legR: -10, eye: 'happy' },
  { sy: 0.91, sx: 1.06, armL: 40, armR: 40, eye: 'happy' },
];

/** The magnifier covers the right eye, and the eye seen through it is larger. */
const magnifier = (t, c) => `<g transform="translate(${n(sin(t) * 1.6)} ${n(sin(t, 2) * 0.8)})">
    ${line('M 40 -72 L 53 -55', '#7c3f12', 7)}${line('M 40 -72 L 53 -55', '#c2711f', 4)}
    <circle cx="27" cy="-88" r="20" fill="#e8f6ff" stroke="#7c3f12" stroke-width="6"/><circle cx="27" cy="-88" r="20" fill="none" stroke="#f5b13d" stroke-width="3.4"/>
    <g transform="translate(27 -88) scale(1.22) translate(${-EYE_X} ${-EYE_Y})">${eye(1, { look: 3 }, { ...c, eyes: { ...c.eyes, lid: 0 } })}</g>
    ${line('M 14 -96 Q 17 -103 24 -104', '#fff', 2.6, 0.9)}</g>`;

/** Each animation in the order the format wants them: frames, mirrored or not, and time (0 to 1) to pose. */
const STATES = [
  // idle
  [
    6,
    false,
    (t, i) => ({
      sy: 1 + sin(t) * 0.012,
      nod: n(sin(t) * -1.3),
      sway: sin(t) * 5,
      armL: 14 + sin(t) * 4,
      armR: 14 + sin(t) * 4,
      eye: i === 4 ? 'blink' : 'open',
    }),
  ],
  [8, false, run],
  [8, true, run],
  // wave
  [
    4,
    false,
    (t, i) => ({
      headTilt: -5 + sin(t) * 2,
      armR: 130 + sin(t) * 15,
      armL: 18,
      mouth: 'open',
      brow: 'up',
      eye: i % 2 ? 'happy' : 'open',
      sway: sin(t) * 7,
    }),
  ],
  // jump
  [5, false, (_, i) => ({ mouth: 'open', brow: 'up', sway: (JUMP[i].dy ?? 0) * -0.8, ...JUMP[i] })],
  // failed
  [
    8,
    false,
    (t, _, c) => ({
      sy: 0.97,
      headTilt: sin(t) * 6,
      eye: 'dizzy',
      mouth: 'wobble',
      brow: 'worried',
      blush: false,
      armL: 8,
      armR: 8,
      sway: sin(t) * -7,
      extras:
        [0, 1, 2]
          .map((i) => {
            const a = t * TAU + (i * TAU) / 3;
            return sparkle(n(96 + Math.cos(a) * 46), n(c.crown + Math.sin(a) * 8), 8);
          })
          .join('') + cel('M 152 74 q 9 13 0 17 q -9 -4 0 -17 Z', '#8fd8ff', '#1573a8', '', 1.8),
    }),
  ],
  // waiting
  [
    6,
    false,
    (t, i) => ({
      look: sin(t) * 8,
      headTilt: sin(t) * 4,
      mouth: 'flat',
      brow: 'up',
      eye: i === 5 ? 'blink' : 'open',
      liftR: Math.max(0, sin(t, 2)) * 4,
      sway: sin(t) * 5,
      extras: [0, 1, 2]
        .filter((d) => d <= i % 4)
        .map((d) => `<circle cx="${156 + d * 11}" cy="26" r="4" fill="#64748b" stroke="#fff" stroke-width="1.2"/>`)
        .join(''),
    }),
  ],
  // running: busy with work, not moving
  [
    6,
    false,
    (t, i, c) => ({
      lookY: 6,
      nod: n(hump(t * 2)),
      mouth: 'flat',
      brow: 'keen',
      eye: 'focus',
      armL: -30 + sin(t, 2) * 6,
      armR: -30 - sin(t, 2) * 6,
      sway: sin(t) * 3,
      front: c.busy(t, i),
    }),
  ],
  // review
  [
    6,
    false,
    (t, _, c) => ({
      look: 4,
      lookY: 1,
      headTilt: 3 + sin(t),
      mouth: 'o',
      brow: 'up',
      armR: 104,
      sway: sin(t) * 3,
      front: magnifier(t, c),
    }),
  ],
];

/** Sixteen directions, clockwise from straight up. */
const LOOKS = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8;
  return {
    look: Math.sin(a) * 11,
    lookY: -Math.cos(a) * 9,
    headTilt: Math.sin(a) * 4,
    nod: n(-Math.cos(a) * 1.5),
    sway: Math.sin(a) * -6,
  };
});

const render = (svg) =>
  sharp(Buffer.from(svg)).resize(FRAME_WIDTH, FRAME_HEIGHT, { kernel: 'lanczos3' }).png().toBuffer();

/** Draws a character's sheet and pet.json into `<outDir>/<id>/`. Lossless, because lossy WebP blurs coloured edges. */
export async function drawChibi(character, outDir) {
  const draw = (poses, flip = false) => Promise.all(poses.map((pose) => render(frame(pose, flip, character))));
  const rows = [];
  for (const [count, flip, motion] of STATES)
    rows.push(
      await draw(
        Array.from({ length: count }, (_, i) => motion(i / count, i, character)),
        flip,
      ),
    );
  rows.push(await draw(LOOKS.slice(0, 8)), await draw(LOOKS.slice(8)));
  await writePet(character, rows, outDir, { lossless: true, effort: 6 });
}
