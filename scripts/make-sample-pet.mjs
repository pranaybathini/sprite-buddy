/**
 * Draws the sample pets that ship with sprite-buddy, so the demo and tests never depend on anyone
 * else's characters.
 *   npm run sample   ->  assets/<id>/{pet.json,spritesheet.webp}
 *
 * A character is a colour set plus its ears, crown and tail; the animations live in pet-kit.mjs.
 * Their speech lives in assets/<id>/lines.json and is written by hand.
 */
import { drawPet } from './pet-kit.mjs';

const none = () => '';

/** Blip: a round mint creature with a sprout on its head. */
const blip = {
  id: 'blip',
  displayName: 'Blip',
  description: 'An original sample pet that ships with sprite-buddy.',
  ink: '#134e4a',
  skin: ['#99f6e4', '#2dd4bf', '#0d9488'],
  belly: '#ccfbf1',
  limb: '#2dd4bf',
  foot: '#14b8a6',
  cheek: '#fda4af',
  back: none,
  ears: () =>
    [-1, 1]
      .map(
        (
          s,
        ) => `<path d="M ${s * 30} -100 Q ${s * 46} -126 ${s * 52} -98 Q ${s * 44} -92 ${s * 30} -94 Z" fill="#2dd4bf" stroke="#134e4a" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M ${s * 37} -101 Q ${s * 45} -114 ${s * 47} -99 Z" fill="#fda4af"/>`,
      )
      .join(''),
  crown: (sway) => `<g transform="rotate(${sway} 0 -108)">
    <path d="M 0 -108 Q 3 -122 -2 -130" stroke="#134e4a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M -2 -130 Q -22 -142 -26 -126 Q -10 -118 -2 -130 Z" fill="#86efac" stroke="#134e4a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M -2 -130 Q 14 -146 24 -134 Q 12 -122 -2 -130 Z" fill="#4ade80" stroke="#134e4a" stroke-width="3" stroke-linejoin="round"/></g>`,
};

/** Ember: a small fox spirit with tall ears, a flame tuft and a bushy white-tipped tail. */
const ember = {
  id: 'ember',
  displayName: 'Ember',
  description: 'A small fox spirit with a flame on its head. An original sample pet that ships with sprite-buddy.',
  ink: '#7c2d12',
  skin: ['#fed7aa', '#fb923c', '#ea580c'],
  belly: '#fff7ed',
  limb: '#fb923c',
  foot: '#9a3412',
  cheek: '#fda4af',
  nose: '<path d="M -5 -57 Q 0 -61 5 -57 Q 3 -52 0 -51 Q -3 -52 -5 -57 Z" fill="#431407"/>',
  // behind the body, wagging with the flame
  back: ({
    sway = 0,
  }) => `<g transform="translate(36 -30) rotate(${(sway * 1.2).toFixed(1)}) scale(0.7) translate(-40 30)">
    <path d="M 38 -30 C 72 -10 112 -46 100 -100 C 86 -84 68 -80 46 -70 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 100 -100 C 104 -80 98 -66 88 -58 C 84 -72 90 -86 100 -100 Z" fill="#fff7ed" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/></g>`,
  ears: () =>
    [-1, 1]
      .map(
        (
          s,
        ) => `<path d="M ${s * 24} -96 L ${s * 38} -138 L ${s * 54} -90 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M ${s * 33} -100 L ${s * 39} -122 L ${s * 47} -96 Z" fill="#7c2d12"/>`,
      )
      .join(''),
  crown: (sway) => `<g transform="rotate(${sway} 0 -106)">
    <path d="M -12 -106 C -22 -122 -8 -128 -10 -144 C 2 -134 8 -122 2 -106 Z" fill="#fbbf24" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 0 -106 C -4 -126 14 -130 16 -148 C 24 -130 26 -116 16 -106 Z" fill="#f97316" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 4 -106 C 2 -116 10 -122 12 -130 C 16 -120 16 -112 12 -106 Z" fill="#fef08a"/></g>`,
};

for (const character of [blip, ember]) await drawPet(character);
