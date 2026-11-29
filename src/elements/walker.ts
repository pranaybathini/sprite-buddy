import type { PetState } from '../core/types';

export interface WalkerHost {
  /** Whether the pet may wander at all. */
  enabled(): boolean;
  /** Whether something else is going on right now. */
  busy(): boolean;
  /** Where the pet is and how far left it can go, as offsets from the corner. */
  position(): { x: number; y: number };
  room(): number;
  move(x: number, y: number): void;
  animate(state: PetState): void;
  /** Called once with the pet's final place after a walk ends or is interrupted. */
  arrived(): void;
}

const MS_PER_PIXEL = 7;
const SHORTEST_WALK = 60;
export const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Strolls the companion along its row now and then. */
export class Walker {
  private timer?: ReturnType<typeof setTimeout>;
  private frame = 0;
  private moving = false;

  constructor(private host: WalkerHost) {}

  get walking() {
    return this.moving;
  }

  /** Plans the next walk, replacing any plan already made. */
  schedule() {
    clearTimeout(this.timer);
    if (this.moving || !this.host.enabled()) return;
    this.timer = setTimeout(() => this.walk(), between(5000, 12000));
  }

  /** Ends a walk where the pet is now and plans the next one. A pending plan is left alone. */
  stop() {
    if (!this.moving) return;
    cancelAnimationFrame(this.frame);
    this.moving = false;
    this.host.animate('idle');
    this.host.arrived();
    this.schedule();
  }

  /** Stops walking and forgets the plan. */
  cancel() {
    this.stop();
    clearTimeout(this.timer);
  }

  private walk() {
    const room = this.host.room();
    const from = this.host.position();
    const target = -Math.round(Math.random() * room);
    if (this.host.busy() || room < SHORTEST_WALK || Math.abs(target - from.x) < SHORTEST_WALK) return this.schedule();
    this.moving = true;
    this.host.animate(target > from.x ? 'runRight' : 'runLeft');
    const duration = Math.abs(target - from.x) * MS_PER_PIXEL;
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now;
      const progress = Math.min(1, (now - began) / duration);
      this.host.move(from.x + (target - from.x) * progress, from.y);
      if (progress < 1) this.frame = requestAnimationFrame(step);
      else this.stop();
    };
    this.frame = requestAnimationFrame(step);
  }
}
