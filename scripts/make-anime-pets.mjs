/**
 * Draws the anime pets for the website: three original chibi characters, each with its own hair, outfit,
 * eyes and prop. The face, poses and motion live in chibi-kit.mjs.
 *   node scripts/make-anime-pets.mjs  ->  apps/web/public/pets/<id>/{pet.json,spritesheet.webp}
 *
 * Their speech lives beside the sheet in lines.json, written by hand.
 */
import { both, cel, drawChibi, flat, line, star } from './chibi-kit.mjs';

const turn = (degrees, x, y, art) => `<g transform="rotate(${degrees.toFixed(1)} ${x} ${y})">${art}</g>`;
const SKIN = ['#ffeadb', '#f9cdb4'];

/** Hana: a bubbly schoolgirl with long pink twin tails, a sailor uniform and a star clip. */
const hana = (() => {
  const ink = '#5a1a3c';
  const hair = '#ff8fbd';
  const dark = '#e8619a';
  const light = '#ffd0e4';
  const navy = '#33427f';
  const tail = (s) =>
    cel(
      `M ${s * 42} -146 C ${s * 70} -164 ${s * 87} -128 ${s * 82} -92 C ${s * 79} -68 ${s * 85} -48 ${s * 74} -26 C ${s * 73} -36 ${s * 70} -40 ${s * 67} -43 C ${s * 67} -34 ${s * 63} -26 ${s * 56} -20 C ${s * 59} -40 ${s * 55} -56 ${s * 51} -76 C ${s * 47} -98 ${s * 44} -116 ${s * 42} -146 Z`,
      hair,
      ink,
      flat(`M ${s * 40} -140 C ${s * 56} -110 ${s * 58} -80 ${s * 66} -44 L ${s * 58} -14 L ${s * 40} -60 Z`, dark) +
        line(`M ${s * 68} -138 C ${s * 79} -118 ${s * 73} -92 ${s * 73} -70`, light, 4.5),
    );
  return {
    id: 'hana',
    displayName: 'Hana',
    description: 'A bubbly schoolgirl with pink twin tails and a star clip. An original pet drawn for sprite-buddy.',
    ink,
    skin: SKIN,
    lash: '#4a1230',
    brow: '#c2457f',
    iris: ['#c2267f', '#ff6fb5', '#ffd3ea'],
    cheek: '#ff7f9f',
    cheekLine: '#e0446f',
    eyes: { width: 11.5, height: 16, flick: 1.1 },
    headScale: 1.1,
    crown: 24,
    shoulder: [13, -55],
    hip: 7,
    smile: (y) => line(`M -5.5 ${y - 1} Q 0 ${y + 5.5} 5.5 ${y - 1}`, '#4a1230', 2.2),
    back: ({ sway = 0 }) => both((s) => turn(sway * 0.45, s * 48, -140, tail(s))),
    hair: (sway) =>
      cel(
        'M -48 -82 C -60 -132 -34 -157 0 -157 C 34 -157 60 -132 48 -82 C 46 -74 44 -68 41 -62 C 38 -74 38 -88 36 -106 C 32 -101 27 -98 21 -96 C 22 -102 21 -107 18 -113 C 13 -104 7 -98 -2 -95 C 0 -102 -1 -108 -4 -114 C -10 -105 -17 -99 -25 -97 C -23 -103 -24 -107 -27 -112 C -30 -108 -33 -106 -36 -105 C -38 -88 -38 -74 -41 -62 C -44 -68 -46 -74 -48 -82 Z',
        hair,
        ink,
        flat(
          'M -52 -112 C -40 -120 -30 -118 -27 -113 C -20 -122 -10 -120 -4 -115 C 4 -122 14 -120 18 -114 C 26 -120 34 -118 52 -112 L 48 -56 H -48 Z',
          dark,
          0.55,
        ) + line('M -36 -132 Q -24 -143 -10 -141 M 2 -141 Q 18 -142 32 -131', light, 5),
      ) +
      both((s) =>
        turn(
          sway * 0.3,
          s * 45,
          -133,
          `${cel(`M ${s * 44} -134 L ${s * 58} -148 Q ${s * 63} -138 ${s * 58} -127 Z M ${s * 44} -134 L ${s * 36} -148 Q ${s * 30} -142 ${s * 33} -133 Z`, '#fff', ink, flat(`M ${s * 30} -138 H ${s * 64} V -124 H ${s * 30} Z`, '#d8dcf5'))}<circle cx="${s * 45}" cy="-135" r="4.5" fill="#ff5a6e" stroke="${ink}" stroke-width="2"/>`,
        ),
      ) +
      star(24, -121, 9),
    body: ({ sway = 0 }) =>
      cel('M -14 -60 H 14 L 16 -36 H -16 Z', '#fff', ink, flat('M -18 -62 H 18 V -52 Q 0 -44 -18 -52 Z', '#d5d9ee')) +
      turn(
        sway * 0.4,
        0,
        -38,
        cel(
          'M -15 -40 H 15 L 27 -17 Q 20 -13 14 -17 Q 7 -12 0 -16 Q -7 -12 -14 -17 Q -20 -13 -27 -17 Z',
          navy,
          ink,
          line('M -8 -38 L -14 -16 M 0 -38 V -15 M 8 -38 L 14 -16', '#1f2a5c', 2) +
            line('M -25 -20 Q 0 -13 25 -20', '#fff', 1.6),
        ),
      ) +
      cel('M -15 -61 H 15 L 14 -52 L 0 -45 L -14 -52 Z', navy, ink, line('M -12 -54 L 0 -48 L 12 -54', '#fff', 1.4)) +
      cel('M 0 -48 L -11 -53 L -10 -41 Z M 0 -48 L 11 -53 L 10 -41 Z', '#ff5a6e', ink, '', 2) +
      `<circle cx="0" cy="-47.5" r="3" fill="#ff5a6e" stroke="${ink}" stroke-width="1.8"/>`,
    arm: () =>
      cel(
        'M -3.4 6 L -3.4 19 Q -6 26 0 26.5 Q 6 26 3.4 19 L 3.4 6 Z',
        SKIN[0],
        ink,
        flat('M -4 6 H 4 V 11 H -4 Z', SKIN[1]),
      ) +
      cel('M -5 -3 Q 0 -7 5 -3 L 7 9 Q 0 13 -7 9 Z', '#fff', ink, flat('M -8 4 H 8 V 14 H -8 Z', '#d5d9ee')) +
      line('M -6 8 Q 0 11.5 6 8', navy, 2.2),
    leg: () =>
      cel('M -4.6 0 L -4.4 20 H 4.4 L 4.6 0 Z', SKIN[0], ink) +
      cel('M -5 10 H 5 L 4.6 20 H -4.6 Z', '#fff', ink, flat('M -6 9 H 6 V 12 H -6 Z', '#d5d9ee')) +
      cel('M -7 24 Q -8 17 0 17 Q 8 17 7 24 Z', '#8a4a2f', ink, line('M -4 20 Q 0 18.5 3 20', '#c98360', 1.6)),
    busy: (t) =>
      cel('M -21 -50 L 21 -50 L 24 -30 L -24 -30 Z', '#fff3b8', ink, flat('M -26 -36 H 26 V -28 H -26 Z', '#f0cf63')) +
      line(`M -14 -44 H ${(-6 + t * 18).toFixed(1)} M -15 -38.5 H ${(-9 + t * 14).toFixed(1)}`, '#c08a2b', 1.8) +
      `<g transform="translate(${(2 + Math.sin(t * Math.PI * 4) * 5).toFixed(1)} 0)">${line('M 4 -41 L 13 -58', ink, 6)}${line('M 4 -41 L 13 -58', '#ff5a6e', 3)}</g>`,
  };
})();

/** Sora: an energetic boy with spiky blue hair, big headphones, a yellow hoodie and chunky sneakers. */
const sora = (() => {
  const ink = '#14315c';
  const hair = '#4db8ff';
  const dark = '#2384d8';
  const light = '#c2ebff';
  const cloth = '#ffc933';
  const shade = '#eb9a1c';
  return {
    id: 'sora',
    displayName: 'Sora',
    description:
      'An energetic boy with spiky blue hair, headphones and a yellow hoodie. An original pet drawn for sprite-buddy.',
    ink,
    skin: SKIN,
    lash: '#0e2342',
    brow: '#1b62a8',
    browWidth: 3.6,
    iris: ['#0f7a5c', '#2ec98f', '#c8ffe2'],
    cheek: '#ff9b7a',
    cheekLine: '#e8683f',
    eyes: { width: 11, height: 14.5, flick: 0.35 },
    headScale: 1.05,
    fang: true,
    crown: 22,
    shoulder: [15, -54],
    hip: 8,
    // a sticking plaster across the nose
    mark: `<rect x="-6.5" y="-79.5" width="13" height="5.4" rx="2.4" fill="#fff" stroke="${ink}" stroke-width="1.4"/><path d="M -2 -79 v 4.4 M 2 -79 v 4.4" stroke="#f0a58c" stroke-width="1.1"/>`,
    smile: (y) =>
      line(`M -7 ${y - 1.5} Q 1 ${y + 5} 7.5 ${y - 3}`, '#0e2342', 2.4) +
      `<path d="M 2.6 ${y + 1.6} L 6 ${y - 0.6} L 5.4 ${y + 3.4} Z" fill="#fff" stroke="#0e2342" stroke-width="1"/>`,
    back: ({ sway = 0 }) =>
      turn(
        sway * 0.3,
        0,
        -100,
        cel(
          'M -46 -128 L -66 -116 L -54 -108 L -70 -92 L -54 -90 L -60 -72 L -40 -74 L 0 -66 L 40 -74 L 60 -72 L 54 -90 L 70 -92 L 54 -108 L 66 -116 L 46 -128 Z',
          dark,
          ink,
        ),
      ) + cel('M -26 -60 Q -30 -74 0 -74 Q 30 -74 26 -60 L 18 -48 H -18 Z', shade, ink),
    hair: (sway) =>
      turn(
        sway * 0.25,
        0,
        -110,
        cel(
          'M -47 -86 L -62 -98 Q -53 -104 -51 -112 L -71 -121 Q -57 -127 -51 -136 L -61 -153 Q -44 -151 -33 -149 Q -24 -166 -3 -175 Q -5 -164 1 -157 Q 17 -172 42 -171 Q 32 -162 33 -151 Q 49 -157 66 -149 Q 53 -142 52 -132 Q 63 -129 71 -118 Q 57 -115 52 -107 Q 56 -100 62 -92 L 47 -86 L 41 -78 L 38 -104 L 28 -92 L 22 -110 L 10 -91 L 2 -112 L -10 -92 L -18 -110 L -28 -94 L -36 -106 L -41 -78 Z',
          hair,
          ink,
          flat(
            'M -60 -108 L -36 -116 L -28 -106 L -18 -120 L -8 -106 L 2 -122 L 12 -106 L 22 -120 L 30 -106 L 38 -116 L 60 -108 L 50 -74 H -50 Z',
            dark,
            0.6,
          ) + line('M -38 -134 L -26 -138 M -16 -142 L 0 -141 M 14 -142 L 32 -135', light, 5),
        ),
      ) +
      line('M -49 -98 C -54 -168 54 -168 49 -98', ink, 9.5) +
      line('M -49 -98 C -54 -168 54 -168 49 -98', '#fff', 5) +
      both((s) =>
        cel(
          `M ${s * 45} -108 Q ${s * 63} -112 ${s * 63} -92 Q ${s * 63} -73 ${s * 45} -77 Z`,
          '#ff4d5e',
          ink,
          flat(`M ${s * 40} -88 H ${s * 62} V -70 H ${s * 40} Z`, '#c9253f') +
            line(`M ${s * 57} -102 V -95`, '#ffc2c8', 2.6),
        ),
      ),
    body: () =>
      cel('M -11 -26 H 11 L 14 -14 H 1.5 L 0 -19 L -1.5 -14 H -14 Z', '#3c4f86', ink) +
      cel(
        'M -17 -58 Q 0 -66 17 -58 Q 23 -40 21 -23 Q 0 -17 -21 -23 Q -23 -40 -17 -58 Z',
        cloth,
        ink,
        flat('M -24 -62 H 24 V -53 Q 0 -44 -24 -53 Z M -24 -27 H 24 V -16 H -24 Z', shade),
      ) +
      cel('M -11 -30 L -8 -40 H 8 L 11 -30 Z', '#ffdc73', ink, '', 2) +
      line('M -5 -55 V -45 M 5 -55 V -47', '#fff', 2.4),
    arm: () =>
      `<circle cx="0" cy="25" r="5" fill="${SKIN[0]}" stroke="${ink}" stroke-width="2.6"/>` +
      cel('M -6 -4 Q 0 -8 6 -4 L 8 20 Q 0 25 -8 20 Z', cloth, ink, flat('M -9 15 H 9 V 26 H -9 Z', shade)),
    leg: () =>
      cel('M -4.6 0 L -4.4 18 H 4.4 L 4.6 0 Z', SKIN[0], ink) +
      cel(
        'M -9 24 Q -10 13 0 13 Q 10 13 9 24 Z',
        '#ff4d5e',
        ink,
        flat('M -11 20 H 11 V 26 H -11 Z', '#fff') + line('M -4 16.5 H 4', '#fff', 1.8),
      ),
    busy: (t, i) =>
      cel('M -23 -55 H 23 L 20 -33 H -20 Z', '#dfe7f3', ink, flat('M -24 -38 H 24 V -30 H -24 Z', '#aebdd4')) +
      star(0, -45, 5.5, i % 2 ? '#ffd84d' : '#fff3b8', ink) +
      cel('M -27 -33 H 27 L 25 -28 H -25 Z', '#c3cfe0', ink),
  };
})();

/** Luna: a drowsy little witch with long lilac hair, a big crooked hat and a cape. */
const luna = (() => {
  const ink = '#2c1a5e';
  const hair = '#d9ccff';
  const dark = '#ab96ee';
  const light = '#ffffff';
  const cloth = '#6a48d7';
  const shade = '#4a2ba8';
  const gold = '#ffd24a';
  const moon = (x, y, r) =>
    `<path d="M ${x + r * 0.5} ${y - r * 0.87} A ${r} ${r} 0 1 0 ${x + r * 0.5} ${y + r * 0.87} A ${r * 0.93} ${r * 0.93} 0 0 1 ${x + r * 0.5} ${y - r * 0.87} Z" fill="${gold}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
  return {
    id: 'luna',
    displayName: 'Luna',
    description:
      'A drowsy little witch with long lilac hair and a crooked hat. An original pet drawn for sprite-buddy.',
    ink,
    skin: ['#fff0ea', '#f3cfd0'],
    lash: '#2a1657',
    brow: '#8d74d6',
    iris: ['#5a2fc2', '#a67cff', '#ffe08a'],
    cheek: '#ff9ec4',
    cheekLine: '#e0669a',
    eyes: { width: 11.5, height: 15, flick: 0.8, lid: 0.34 },
    headScale: 1.02,
    crown: 26,
    shoulder: [13, -54],
    hip: 7,
    smile: (y) => line(`M -5.5 ${y - 0.5} Q -2.7 ${y + 3.6} 0 ${y} Q 2.7 ${y + 3.6} 5.5 ${y - 0.5}`, '#2a1657', 2),
    back: ({ sway = 0 }) =>
      turn(
        sway * 0.35,
        0,
        -110,
        cel(
          'M -46 -120 C -60 -84 -56 -44 -62 -14 Q -54 -8 -46 -14 Q -38 -7 -28 -13 Q 0 -20 28 -13 Q 38 -7 46 -14 Q 54 -8 62 -14 C 56 -44 60 -84 46 -120 Z',
          hair,
          ink,
          flat('M -44 -100 C -46 -60 -40 -30 -44 -4 H 44 C 40 -30 46 -60 44 -100 Z', dark) +
            both((s) => line(`M ${s * 53} -70 C ${s * 51} -50 ${s * 55} -36 ${s * 55} -24`, light, 3)),
        ),
      ),
    hair: () =>
      cel(
        'M -45 -122 C -54 -96 -52 -70 -50 -46 Q -44 -41 -38 -46 C -40 -66 -38 -84 -36 -103 Q -30 -99 -24 -100 L -23 -106 L -20 -99 Q -10 -96 -1 -98 L 1 -105 L 4 -98 Q 14 -97 22 -100 L 24 -106 L 26 -100 Q 32 -100 36 -103 C 38 -84 40 -66 38 -46 Q 44 -41 50 -46 C 52 -70 54 -96 45 -122 C 40 -132 -40 -132 -45 -122 Z',
        hair,
        ink,
        flat('M -56 -132 H 56 V -110 Q 0 -100 -56 -110 Z', dark) + line('M -47 -84 V -66 M 47 -84 V -66', light, 3),
      ),
    hat: (sway) =>
      turn(
        sway * 0.35 - 4,
        0,
        -118,
        cel(
          'M -36 -122 C -30 -146 -20 -160 -6 -170 C 8 -180 24 -182 40 -172 C 30 -172 26 -168 26 -162 C 32 -148 36 -136 37 -122 Z',
          cloth,
          ink,
          flat(
            'M 4 -178 C 30 -184 44 -174 40 -172 C 28 -172 26 -168 26 -162 C 34 -146 36 -134 38 -120 H 12 C 18 -140 14 -160 4 -178 Z',
            shade,
          ) + line('M -22 -138 Q -16 -150 -8 -157', '#a88cff', 4),
        ) +
          cel(
            'M -37 -120 Q 0 -134 38 -120 L 38 -130 Q 0 -144 -34 -131 Z',
            gold,
            ink,
            flat('M 14 -142 H 40 V -116 H 14 Z', '#e09a1f'),
          ) +
          cel(
            'M -74 -112 C -56 -130 -30 -128 0 -128 C 30 -128 56 -130 74 -112 C 56 -106 30 -112 0 -112 C -30 -112 -56 -106 -74 -112 Z',
            cloth,
            ink,
            flat('M -76 -115 Q 0 -122 76 -115 V -100 H -76 Z', shade),
          ) +
          moon(-12, -133, 8.5),
      ),
    body: () =>
      cel(
        'M -13 -58 H 13 L 25 -17 Q 12 -11 0 -15 Q -12 -11 -25 -17 Z',
        '#43309a',
        ink,
        flat('M -4 -58 L -9 -8 H -26 L -14 -58 Z', '#5a44bd') +
          line('M -25 -21 Q -12 -15 0 -19 Q 12 -15 25 -21', gold, 2),
      ) +
      cel(
        'M -15 -60 H 15 L 19 -45 Q 10 -40 0 -43 Q -10 -40 -19 -45 Z',
        '#fff',
        ink,
        flat('M -20 -62 H 20 V -53 Q 0 -46 -20 -53 Z', '#d5c9f7'),
      ) +
      star(0, -46, 6.5, gold, ink),
    arm: () =>
      `<circle cx="0" cy="24" r="4.8" fill="#fff0ea" stroke="${ink}" stroke-width="2.6"/>` +
      cel(
        'M -4.5 -4 Q 0 -8 4.5 -4 L 10 19 Q 0 24 -10 19 Z',
        cloth,
        ink,
        flat('M 1 -6 H 12 V 26 H 4 Z', shade) + line('M -9 17.5 Q 0 21.5 9 17.5', gold, 1.8),
      ),
    leg: () =>
      cel('M -4.6 0 L -4.4 20 H 4.4 L 4.6 0 Z', '#4b3b86', ink) +
      cel('M -7.5 24 Q -8 13 0 13 Q 8 13 7.5 24 Z', shade, ink, line('M -5 16 H 5', gold, 1.8)),
    busy: (t) => {
      const glow = 0.45 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.35;
      return `<circle cx="0" cy="-40" r="17" fill="#b9a0ff" opacity="${(glow * 0.6).toFixed(2)}"/><circle cx="0" cy="-40" r="12" fill="#8fe3ff" stroke="${ink}" stroke-width="2.6"/><path d="M -10 -36 Q 0 -28 10 -36 Q 6 -30 0 -29 Q -6 -30 -10 -36 Z" fill="#5f8df5"/><path d="M -6 -45 Q -4 -49 1 -49" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>${star(2, -39, 4 + glow * 2, '#fff3b8', gold)}`;
    },
  };
})();

const out = new URL(process.argv[2] ?? '../apps/web/public/pets/', import.meta.url);
for (const character of [hana, sora, luna]) await drawChibi(character, out);
