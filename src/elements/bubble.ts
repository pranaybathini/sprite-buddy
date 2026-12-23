import { h, icon } from './dom';

/**
 * The speech bubble: a hand-drawn comic outline in one of seven styles, with a tail that points at the
 * pet. The outline is SVG drawn at the bubble's real size, so it fits any amount of text, and a small
 * filter wobbles the ink. It is made of SVG elements and constructed styles only, so strict CSP is fine.
 */
const VARIANTS = ['round', 'oval', 'banner', 'dashed', 'burst', 'cloud', 'jag'] as const;
export type BubbleVariant = (typeof VARIANTS)[number];
type Variant = BubbleVariant;
type Tail = 'curve' | 'zig' | 'dots' | 'swoosh';

const TAIL: Record<Variant, Tail> = {
  round: 'curve',
  oval: 'curve',
  banner: 'curve',
  dashed: 'curve',
  burst: 'zig',
  cloud: 'dots',
  jag: 'zig',
};
/** Space that keeps the text inside the part of the shape that is wide enough for it. */
const PADDING: Record<Variant, string> = {
  round: '12px 16px',
  oval: '20px 28px',
  banner: '10px 16px',
  dashed: '20px 28px',
  burst: '36px 40px',
  cloud: '24px 28px',
  jag: '12px 16px',
};
const CENTERED = new Set<Variant>(['oval', 'dashed', 'burst', 'cloud']);
const WIDE = new Set<Variant>(['burst', 'cloud']);
const SVG = 'http://www.w3.org/2000/svg';

let lastVariant: Variant | null = null;
let filterCount = 0;

/** A random style that is never the same as the one before it. */
function randomVariant(): Variant {
  const pool = VARIANTS.filter((v) => v !== lastVariant);
  return (lastVariant = pool[Math.floor(Math.random() * pool.length)]);
}

function svg(tag: string, attrs: Record<string, string | number> = {}, ...children: SVGElement[]) {
  const el = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  el.append(...children);
  return el;
}

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fixed = (n: number) => n.toFixed(1);

function burstPoints(w: number, h: number, seed: number) {
  const next = random(seed);
  const n = Math.max(12, Math.round((w + h) / 24));
  const points: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = (i * Math.PI) / n - Math.PI / 2 + (next() - 0.5) * 0.08;
    const k = i % 2 === 0 ? 1 - next() * 0.06 : 0.84 + (next() - 0.5) * 0.06;
    points.push(
      `${fixed(w / 2 + Math.cos(angle) * (w / 2 - 3) * k)},${fixed(h / 2 + Math.sin(angle) * (h / 2 - 3) * k)}`,
    );
  }
  return points.join(' ');
}

function cloudPath(w: number, h: number, seed: number) {
  const next = random(seed);
  const rx = w / 2 - 9;
  const ry = h / 2 - 9;
  const n = Math.max(8, Math.min(16, Math.round((w + h) / 36)));
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2 + (next() - 0.5) * 0.12;
    return [w / 2 + Math.cos(angle) * rx, h / 2 + Math.sin(angle) * ry];
  });
  let d = `M${fixed(points[0][0])} ${fixed(points[0][1])}`;
  for (let i = 1; i <= n; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i % n];
    const radius = fixed(Math.hypot(x1 - x0, y1 - y0) * (0.56 + next() * 0.06));
    d += ` A${radius} ${radius} 0 0 1 ${fixed(x1)} ${fixed(y1)}`;
  }
  return `${d} Z`;
}

/** Where the outline sits at a given x, so the tail starts exactly on it. */
function edgeY(variant: Variant, w: number, h: number, x: number, up: boolean) {
  if (variant === 'round' || variant === 'banner' || variant === 'jag') return up ? h : 0;
  const k = variant === 'burst' ? 0.9 : variant === 'cloud' ? 1.02 : 1;
  const rx = (w / 2 - 2) * k;
  const ry = (h / 2 - 2) * k;
  const dx = Math.max(-0.96, Math.min(0.96, (x - w / 2) / rx));
  const dy = ry * Math.sqrt(1 - dx * dx);
  return up ? h / 2 + dy : h / 2 - dy;
}

function tailShape(kind: Tail) {
  // one curved stroke from the bubble's edge to a point over the pet; the fill hides the outline under its base
  if (kind === 'swoosh')
    return svg(
      'g',
      {},
      svg('path', {
        class: 'fill',
        d: 'M -27 -2 L 4 -2 L 4 -1 C 4 9 3 19 1 29 C -3 25 -6 18 -9 11 C -13 5 -19 1 -27 -1 Z',
      }),
      svg('path', { class: 'ink', d: 'M -27 -1 C -19 1 -13 5 -9 11 C -6 18 -3 25 1 29 C 3 19 4 9 4 -1' }),
    );
  if (kind === 'dots')
    return svg(
      'g',
      {},
      svg('circle', { class: 'paper', cx: 9, cy: 10, r: 6 }),
      svg('circle', { class: 'paper', cx: 4, cy: 25, r: 3.5 }),
    );
  if (kind === 'zig')
    return svg(
      'g',
      {},
      svg('polygon', { class: 'fill', points: '2,-2 20,-2 20,2 12,11 17,13 5,28 8,15 2,13' }),
      svg('path', { class: 'ink', d: 'M20 2 L12 11 L17 13 L5 28 L8 15 L2 13 L2 2' }),
    );
  return svg(
    'g',
    {},
    svg('path', { class: 'fill', d: 'M2 -2 L18 -2 L18 1 C14 12 10 20 3 27 C3 20 2 12 2 1 Z' }),
    svg('path', { class: 'ink', d: 'M18 1 C14 12 10 20 3 27 C3 20 2 12 2 1' }),
  );
}

function bodyShape(variant: Variant, w: number, h: number, seed: number) {
  const radius = Math.min(20, h / 3);
  const ellipse = (inset: number, attrs: Record<string, string | number>) =>
    svg('ellipse', { cx: w / 2, cy: h / 2, rx: w / 2 - inset, ry: h / 2 - inset, ...attrs });
  const box = (x: number, attrs: Record<string, string | number>) =>
    svg('rect', { x, y: x, width: w - 4, height: h - 4, rx: radius, ...attrs });
  switch (variant) {
    case 'oval':
      return [ellipse(2, { class: 'paper' })];
    case 'dashed':
      return [ellipse(2, { class: 'paper' }), ellipse(8, { class: 'dash' })];
    case 'banner':
      return [box(6, { class: 'shade' }), box(2, { class: 'paper' })];
    case 'burst': {
      const ticks = [-2.35, -0.8, 0.8, 2.35, 3.14, 0].map((a) => {
        const x = w / 2 + Math.cos(a) * (w / 2 + 2);
        const y = h / 2 + Math.sin(a) * (h / 2 + 2);
        return svg('line', { class: 'tick', x1: x, y1: y, x2: x + Math.cos(a) * 9, y2: y + Math.sin(a) * 9 });
      });
      return [svg('polygon', { class: 'paper', points: burstPoints(w, h, seed) }), ...ticks];
    }
    case 'cloud':
      return [svg('path', { class: 'paper', d: cloudPath(w, h, seed) })];
    default:
      return [box(2, { class: 'paper' })];
  }
}

interface Look {
  variant: Variant;
  seed: number;
  /** The bubble is above the pet. */
  up: boolean;
  /** The bubble hangs from the right edge, so the pet is on the right. */
  right: boolean;
  /** Width of the pet the tail points at the middle of. */
  petWidth: number;
  /** Whether the tail is drawn. A bubble that is not the pet's latest word has none. */
  tail: boolean;
  /** Draws the outline as it is, without the wobble. */
  clean: boolean;
}

/** Draws the outline and tail into `canvas` for a bubble of the given size. */
function draw(canvas: SVGSVGElement, w: number, h: number, look: Look) {
  const { variant, seed, up, right, petWidth, tail: hasTail, clean } = look;
  const filter = `sb-wobble-${++filterCount}`;
  const low = CENTERED.has(variant) ? w * 0.22 : 28;
  const tailX = Math.max(low, Math.min(w - low, right ? w - petWidth / 2 : petWidth / 2));
  const y = edgeY(variant, w, h, tailX, up);
  // a steady outline gets the curved tail whose tip lands on the middle of the pet
  const swoosh = clean && TAIL[variant] === 'curve';
  const flip = `${right ? 'translate(24 0) scale(-1 1)' : ''} ${up ? '' : 'translate(0 32) scale(1 -1)'}`.trim();
  const tail = swoosh
    ? svg(
        'g',
        { transform: `translate(${fixed(tailX)} ${fixed(y)}) scale(${right ? 1 : -1} ${up ? 1 : -1})` },
        tailShape('swoosh'),
      )
    : svg(
        'g',
        { transform: `translate(${fixed(tailX - (right ? 13 : 11))} ${fixed(up ? y - 2 : y - 30)})` },
        svg('g', { transform: flip }, tailShape(TAIL[variant])),
      );
  canvas.setAttribute('viewBox', `0 0 ${w} ${h}`);
  canvas.replaceChildren(
    svg(
      'defs',
      {},
      svg(
        'filter',
        { id: filter, filterUnits: 'userSpaceOnUse', x: -24, y: -24, width: w + 48, height: h + 72 },
        svg('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.03, numOctaves: 2, seed: seed % 97, result: 'n' }),
        svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 3 }),
      ),
    ),
    svg('g', clean ? {} : { filter: `url(#${filter})` }, ...bodyShape(variant, w, h, seed), ...(hasTail ? [tail] : [])),
  );
}

export interface BubbleOptions {
  up: boolean;
  right: boolean;
  petWidth: number;
  /** Adds a dismiss button. A bubble that stays until the conversation ends leaves it out. */
  onClose?: () => void;
  /** One of the seven outlines. A random one that differs from the last when left out. */
  variant?: BubbleVariant;
  /** Draws the tail towards the pet. Default true. */
  tail?: boolean;
  /** A steady outline for a conversation, not the wobbling ink of a passing remark. */
  clean?: boolean;
  /** Turns the text into content, for instance to draw Markdown. Left out, the text is shown as it is. */
  format?: (text: string) => Node[];
}

/** A speech bubble holding `message` as text. `stop` ends the watching of its size. */
export function speechBubble(
  message: string,
  { up, right, petWidth, onClose, variant, tail = true, clean = false, format }: BubbleOptions,
) {
  const look: Look = {
    variant: variant ?? randomVariant(),
    seed: Math.floor(Math.random() * 1e6),
    up,
    right,
    petWidth,
    tail,
    clean,
  };
  const canvas = svg('svg', { 'aria-hidden': 'true', width: 0, height: 0 }) as SVGSVGElement;
  const words = h('span', { class: 'words' });
  const setContent = (content: (Node | string)[]) => words.replaceChildren(...content);
  const setText = (next: string) => setContent(format ? format(next) : [next]);
  setText(message);
  const text = h('div', { class: 'text' }, words);
  text.style.padding = PADDING[look.variant];
  const frame = h(
    'div',
    { class: 'frame' },
    canvas,
    text,
    onClose ? h('button', { type: 'button', 'aria-label': 'Dismiss message', onclick: onClose }, icon('x')) : null,
  );
  const element = h('div', { class: 'bubble', part: 'bubble', role: 'status' }, frame);
  element.classList.toggle('left', !right);
  element.classList.toggle('below', !up);
  element.classList.toggle('wide', WIDE.has(look.variant));
  element.classList.toggle('centered', CENTERED.has(look.variant));

  let size = '';
  const redraw = () => {
    const { offsetWidth: w, offsetHeight: height } = frame;
    if (!w || `${w}x${height}` === size) return;
    size = `${w}x${height}`;
    canvas.setAttribute('width', String(w));
    canvas.setAttribute('height', String(height));
    draw(canvas, w, height, look);
  };
  const watcher = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(redraw);
  watcher?.observe(frame);
  const start = () => {
    watcher?.observe(frame);
    redraw();
  };
  return {
    element,
    /** Where extra content such as buttons goes, under the words. */
    text,
    setText,
    /** Shows ready-made content, such as the dots of a bubble that is still thinking. */
    setContent,
    stop: () => watcher?.disconnect(),
    /** Watches the size again after `stop`, for a bubble that is shown once more. */
    start,
    redraw,
  };
}
