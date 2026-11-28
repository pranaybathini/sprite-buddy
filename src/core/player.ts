import { durationsFor, type Pet, type PetState } from './types';

/** States that play once and then settle back on the first frame. */
const ONE_SHOT: ReadonlySet<PetState> = new Set(['jump']);

export interface PlayerOptions {
  /** Rendered width of one frame in CSS pixels. Default 96. */
  width?: number;
  state?: PetState;
  /** Show the first frame of the state without animating. */
  still?: boolean;
  /** Called when a play-once state has finished. */
  onDone?: (state: PetState) => void;
}

const cssUrl = (url: string) => `url("${url.replace(/["\\\n\r\f]/g, encodeURIComponent)}")`;
const frameHeight = (pet: Pet, width: number) => Math.round((pet.frame.h * width) / pet.frame.w);

/** Inline styles that show the first frame of one animation row of `pet`. */
export function spriteStyle(pet: Pet, state: PetState, width: number) {
  const h = frameHeight(pet, width);
  return {
    display: 'block',
    width: `${width}px`,
    height: `${h}px`,
    backgroundImage: cssUrl(pet.sheet),
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${pet.cols * width}px ${pet.rowCount * h}px`,
    backgroundPositionX: '0px',
    backgroundPositionY: `${-pet.rows[state].row * h}px`,
  };
}

/** Keyframes that hold each frame for its own duration. */
export function frameKeyframes(state: PetState, frames: number, width: number) {
  const durations = durationsFor(state, frames);
  const total = durations.reduce((a, b) => a + b, 0);
  let at = 0;
  const keyframes: Keyframe[] = durations.map((ms, i) => {
    const offset = at / total;
    at += ms;
    return { backgroundPositionX: `${-i * width}px`, offset, easing: 'steps(1, end)' };
  });
  keyframes.push({ backgroundPositionX: `${-(frames - 1) * width}px`, offset: 1 });
  return { keyframes, duration: total };
}

const motionQuery = () => (typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null);

/** Plays a pet inside any element. The element becomes the sprite. */
export class PetPlayer {
  private opts: Required<Omit<PlayerOptions, 'onDone'>> & Pick<PlayerOptions, 'onDone'>;
  private animation?: Animation;
  private direction: number | null = null;
  private motion = motionQuery();
  private onMotion = () => this.render();

  constructor(
    readonly el: HTMLElement,
    private pet: Pet,
    opts: PlayerOptions = {},
  ) {
    this.opts = { width: 96, state: 'idle', still: false, ...opts };
    el.setAttribute('aria-hidden', 'true');
    this.motion?.addEventListener?.('change', this.onMotion);
    this.render();
  }

  get state() {
    return this.opts.state;
  }

  get reducedMotion() {
    return !!this.motion?.matches;
  }

  setPet(pet: Pet) {
    this.pet = pet;
    this.direction = null;
    this.render();
  }

  /** Switches animation. Setting the same state again restarts it. */
  setState(state: PetState) {
    this.opts.state = state;
    this.direction = null;
    this.render();
  }

  setWidth(width: number) {
    this.opts.width = width;
    this.render();
  }

  setStill(still: boolean) {
    this.opts.still = still;
    this.render();
  }

  /**
   * Turns an idle version 2 pet toward one of 16 directions (0 is up, clockwise).
   * Pass null to go back to the current animation. Ignored for sheets without look rows.
   */
  look(direction: number | null) {
    if (this.pet.rowCount < 11 || this.opts.state !== 'idle') direction = null;
    if (direction === this.direction) return;
    this.direction = direction;
    this.render();
  }

  destroy() {
    this.animation?.cancel();
    this.motion?.removeEventListener?.('change', this.onMotion);
    this.el.removeAttribute('style');
  }

  private render() {
    const { el, opts, pet } = this;
    this.animation?.cancel();
    this.animation = undefined;
    Object.assign(el.style, spriteStyle(pet, opts.state, opts.width));
    if (this.direction !== null) {
      el.style.backgroundPositionX = `${-(this.direction % 8) * opts.width}px`;
      el.style.backgroundPositionY = `${-(9 + Math.floor(this.direction / 8)) * frameHeight(pet, opts.width)}px`;
      return;
    }
    const { frames } = pet.rows[opts.state];
    const once = ONE_SHOT.has(opts.state);
    if (opts.still || this.reducedMotion || frames < 2 || typeof el.animate !== 'function') return;
    const { keyframes, duration } = frameKeyframes(opts.state, frames, opts.width);
    this.animation = el.animate(keyframes, { duration, iterations: once ? 1 : Infinity });
    const state = opts.state;
    if (once) this.animation.onfinish = () => this.opts.onDone?.(state);
  }
}
