/**
 * Draws the anime style pets for the website. They use the same drawing kit as Blip and Ember, with large
 * glossy eyes, hair and small accessories instead of a blob face.
 *   node scripts/make-anime-pets.mjs  ->  apps/web/public/pets/<id>/{pet.json,spritesheet.webp}
 *
 * All three characters are original. Their speech lives beside the sheet in lines.json, written by hand.
 */
import { drawPet } from './pet-kit.mjs';

const none = () => '';
const SKIN = ['#fff4ea', '#ffdcc4', '#f2b597'];

/** A fringe over the forehead with a few pointed locks, and a soft highlight. */
const fringe = (hair, light, ink, parted = 0) => `
  <path d="M -57 -58 C -63 -108 -30 -124 0 -124 C 30 -124 63 -108 57 -58 C 53 -76 47 -86 38 -91 C 37 -79 27 -76 21 -90 C 15 -77 5 -75 ${parted} -91 C -6 -75 -19 -77 -22 -90 C -31 -86 -49 -80 -57 -58 Z" fill="${hair}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M -38 -104 Q -22 -118 -2 -116" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;

/** Hana: a pink twin tailed girl with a star clip and a lavender sailor collar. */
const hana = {
  id: 'hana',
  displayName: 'Hana',
  description: 'A cheerful twin tailed girl with a star clip. An original pet drawn for sprite-buddy.',
  ink: '#4a1d4f',
  skin: SKIN,
  belly: '#fff1e6',
  limb: '#ffdcc4',
  foot: '#7c3aed',
  cheek: '#fb7185',
  iris: ['#d946ef', '#86198f', '#f5d0fe'],
  back: ({ sway = 0 }) =>
    [-1, 1]
      .map(
        (s) => `<g transform="rotate(${(sway * s * 0.6).toFixed(1)} ${s * 50} -90)">
      <path d="M ${s * 48} -96 C ${s * 86} -96 ${s * 92} -40 ${s * 70} -4 C ${s * 66} -22 ${s * 60} -36 ${s * 52} -52 C ${s * 50} -70 ${s * 46} -84 ${s * 48} -96 Z" fill="#f472b6" stroke="#4a1d4f" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M ${s * 70} -92 C ${s * 82} -70 ${s * 80} -44 ${s * 70} -22" stroke="#fbcfe8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>`,
      )
      .join(''),
  ears: none,
  crown: (sway) => `<g transform="rotate(${sway * 0.5} 0 -106)">${fringe('#f472b6', '#fbcfe8', '#4a1d4f')}
    ${[-1, 1].map((s) => `<path d="M ${s * 50} -100 l ${s * 9} -5 l ${s * 3} 9 Z M ${s * 50} -100 l ${s * 9} 12 l ${s * -4} 5 Z" fill="#a78bfa" stroke="#4a1d4f" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
    <path d="M 32 -108 l 3 7 l 8 1 l -6 5 l 2 8 l -7 -4 l -7 4 l 2 -8 l -6 -5 l 8 -1 Z" fill="#fde047" stroke="#4a1d4f" stroke-width="2.6" stroke-linejoin="round"/></g>`,
};

/** Sora: a short sky blue haired kid with an ahoge, big headphones and a white hoodie. */
const sora = {
  id: 'sora',
  displayName: 'Sora',
  description: 'A sky blue haired kid with big headphones and an ahoge. An original pet drawn for sprite-buddy.',
  ink: '#0c3a57',
  skin: SKIN,
  belly: '#f8fafc',
  limb: '#f8fafc',
  foot: '#0ea5e9',
  cheek: '#fb923c',
  iris: ['#fbbf24', '#b45309', '#fef3c7'],
  back: ({ sway = 0 }) => `<g transform="rotate(${(sway * 0.5).toFixed(1)} 0 -80)">
    <path d="M -50 -92 C -64 -60 -60 -34 -46 -20 C -40 -30 -36 -50 -38 -70 Z M 50 -92 C 64 -60 60 -34 46 -20 C 40 -30 36 -50 38 -70 Z" fill="#38bdf8" stroke="#0c3a57" stroke-width="3.4" stroke-linejoin="round"/></g>`,
  ears: none,
  crown: (sway) => `<g transform="rotate(${sway * 0.5} 0 -106)">
    ${fringe('#38bdf8', '#bae6fd', '#0c3a57', -3)}
    <path d="M 4 -122 C -4 -140 14 -148 22 -140 C 12 -138 14 -128 12 -121 Z" fill="#38bdf8" stroke="#0c3a57" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M -60 -62 C -66 -128 66 -128 60 -62" stroke="#1e293b" stroke-width="7.5" fill="none" stroke-linecap="round"/>
    ${[-1, 1].map((s) => `<ellipse cx="${s * 59}" cy="-62" rx="11" ry="17" fill="#1e293b" stroke="#0c3a57" stroke-width="2.6"/><ellipse cx="${s * 61}" cy="-62" rx="5" ry="10" fill="#f43f5e"/>`).join('')}</g>`,
};

/** Luna: a silver haired moon cat with black ears, a long tail and a crescent clip. */
const luna = {
  id: 'luna',
  displayName: 'Luna',
  description: 'A silver haired moon cat with a crescent clip. An original pet drawn for sprite-buddy.',
  ink: '#1e1b4b',
  skin: ['#fff6f0', '#ffe3d4', '#f0bfa8'],
  belly: '#fff1e8',
  limb: '#ffe3d4',
  foot: '#1e1b4b',
  cheek: '#fda4af',
  iris: ['#a78bfa', '#4c1d95', '#ede9fe'],
  back: ({ sway = 0 }) => `
    <g transform="translate(34 -22) rotate(${(sway * 1.3).toFixed(1)}) translate(-34 22)">
      <path d="M 34 -22 C 86 -4 112 -50 96 -88 C 92 -70 80 -52 64 -44 C 56 -38 44 -34 34 -34 Z" fill="#1e1b4b" stroke="#0f0c2e" stroke-width="3.6" stroke-linejoin="round"/></g>
    <path d="M -60 -92 C -80 -60 -76 -20 -52 -2 C -40 -10 -34 -26 -34 -44 L -34 -86 Z M 60 -92 C 80 -60 76 -20 52 -2 C 40 -10 34 -26 34 -44 L 34 -86 Z" fill="#e2e8f0" stroke="#1e1b4b" stroke-width="3.6" stroke-linejoin="round"/>`,
  ears: () =>
    [-1, 1]
      .map(
        (
          s,
        ) => `<path d="M ${s * 22} -100 L ${s * 38} -144 L ${s * 58} -92 Z" fill="#1e1b4b" stroke="#0f0c2e" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M ${s * 33} -102 L ${s * 40} -126 L ${s * 50} -97 Z" fill="#f9a8d4"/>`,
      )
      .join(''),
  crown: (sway) => `<g transform="rotate(${sway * 0.4} 0 -106)">${fringe('#e2e8f0', '#ffffff', '#1e1b4b', 4)}
    <path d="M -34 -112 a 11 11 0 1 0 12 15 a 8.5 8.5 0 1 1 -12 -15 Z" fill="#fde047" stroke="#1e1b4b" stroke-width="2.8" stroke-linejoin="round"/></g>`,
};

const out = new URL('../apps/web/public/pets/', import.meta.url);
for (const character of [hana, sora, luna]) await drawPet(character, out);
