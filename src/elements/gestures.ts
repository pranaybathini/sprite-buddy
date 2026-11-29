import type { PetState } from '../core/types';

export interface GestureHost {
  /** False for an inline pet, which stays in the page flow. */
  movable(): boolean;
  position(): { x: number; y: number };
  move(x: number, y: number): void;
  /** Called when the visitor first takes hold of the pet. */
  grab(): void;
  dragStart(): void;
  animate(state: PetState): void;
  /** Called after a move that should be remembered. */
  save(): void;
  home(): void;
  hide(): void;
  click(): void;
  hover(inside: boolean): void;
}

const DRAG_SLOP = 5;
const STEP = 16;
const BIG_STEP = 64;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Pointer dragging, arrow key movement and clicks on the pet button. */
export function bindGestures(button: HTMLElement, host: GestureHost) {
  let start: { px: number; py: number; x: number; y: number; lastX: number } | null = null;
  let dragging = false;
  // a drag ends with a click event, which must not count as a click
  let dragged = false;

  button.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (!host.movable() || e.button !== 0) return;
    host.grab();
    start = { px: e.clientX, py: e.clientY, lastX: e.clientX, ...host.position() };
    button.setPointerCapture?.(e.pointerId);
  });
  button.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.px;
    const dy = e.clientY - start.py;
    if (!dragging) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      dragging = dragged = true;
      host.dragStart();
    }
    host.move(start.x + dx, start.y + dy);
    const step = e.clientX - start.lastX;
    if (Math.abs(step) > 1) host.animate(step > 0 ? 'runRight' : 'runLeft');
    start.lastX = e.clientX;
  });
  const drop = () => {
    if (dragging) {
      host.animate('idle');
      host.save();
    }
    start = null;
    dragging = false;
  };
  button.addEventListener('pointerup', drop);
  button.addEventListener('pointercancel', drop);
  button.addEventListener('click', () => {
    if (!dragged) host.click();
    dragged = false;
  });
  button.addEventListener('pointerenter', () => !dragging && host.hover(true));
  button.addEventListener('pointerleave', () => !dragging && host.hover(false));
  button.addEventListener('keydown', (e) => {
    if (!host.movable()) return;
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) return host.hide();
    const arrow = ARROWS[e.key];
    if (!arrow && e.key !== 'Home') return;
    e.preventDefault();
    host.grab();
    if (!arrow) return host.home();
    const size = e.shiftKey ? BIG_STEP : STEP;
    const { x, y } = host.position();
    host.move(x + arrow[0] * size, y + arrow[1] * size);
    host.save();
  });

  return {
    get dragging() {
      return dragging;
    },
  };
}
