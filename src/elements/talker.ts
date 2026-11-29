import { chooseLine, fetchLines, mergeLines } from '../core/lines';
import type { Lines } from '../core/paths';
import { speechBubble } from './bubble';
import { between } from './walker';

export interface TalkerHost {
  /** The element the bubble is attached to. */
  anchor(): HTMLElement;
  /** Whether a bubble may be shown at all right now. */
  canShow(): boolean;
  /** Whether the pet may start talking on its own right now. */
  canChat(): boolean;
  /** Called after the pet says one of its own lines. */
  spoke(): void;
}

const FIRST_LINE_MS = 1800;
const SHOWN_MS = 9000;

/**
 * Speech bubbles. Lines come in three layers: the site's, the current pet's and the visitor's own.
 * A page found in a later layer replaces the same page from an earlier one.
 */
export class Talker {
  private site: Lines = {};
  private pet: Lines = {};
  private own: Lines = {};
  private lines: Lines = {};
  private bubble?: { element: HTMLElement; stop: () => void };
  private nextTimer?: ReturnType<typeof setTimeout>;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private siteSource: string | null = null;
  private petSource: string | null = null;
  private last = '';

  constructor(private host: TalkerHost) {}

  get hasLines() {
    return Object.keys(this.lines).length > 0;
  }

  get showing() {
    return !!this.bubble;
  }

  /** Loads the site's lines file. A slower, older request never replaces a newer one. */
  async load(url: string | null) {
    this.siteSource = url;
    this.site = {};
    this.combine();
    if (!url) return;
    const lines = await fetchLines(url);
    if (url === this.siteSource) {
      this.site = lines;
      this.combine();
    }
  }

  /** Loads the lines file of the pet on screen, or forgets the last pet's lines when it has none. */
  async loadPet(url: string | null) {
    this.petSource = url;
    this.pet = {};
    this.combine();
    if (!url) return;
    const lines = await fetchLines(url);
    if (url === this.petSource) {
      this.pet = lines;
      this.combine();
    }
  }

  /** Sets what the visitor wrote for this pet. Returns whether anything changed. */
  setOwn(lines: Lines) {
    const changed = JSON.stringify(lines) !== JSON.stringify(this.own);
    this.own = lines;
    this.combine();
    return changed;
  }

  private combine() {
    this.lines = mergeLines(this.site, this.pet, this.own);
  }

  say(message: string, ms = SHOWN_MS) {
    if (!this.host.canShow()) return;
    this.hush();
    const anchor = this.host.anchor();
    const rect = anchor.getBoundingClientRect();
    const bubble = speechBubble(message, {
      up: rect.top >= 130,
      right: rect.left + rect.width / 2 >= innerWidth / 2,
      petWidth: anchor.offsetWidth || rect.width,
      onClose: () => this.hush(),
    });
    anchor.append(bubble.element);
    bubble.redraw();
    this.bubble = bubble;
    this.hideTimer = setTimeout(() => this.hush(), ms);
  }

  hush() {
    clearTimeout(this.hideTimer);
    this.bubble?.stop();
    this.bubble?.element.remove();
    this.bubble = undefined;
  }

  /** Greets the page shortly, then speaks now and then for as long as the visitor stays. */
  schedule(delay = FIRST_LINE_MS, again = false) {
    clearTimeout(this.nextTimer);
    if (!this.hasLines) return;
    this.nextTimer = setTimeout(() => {
      const line = chooseLine(this.lines, location.pathname, again, this.last);
      if (line && this.host.canChat()) {
        this.last = line;
        this.say(line);
        this.host.spoke();
      }
      this.schedule(between(35000, 70000), true);
    }, delay);
  }

  /** Stops talking and forgets any planned line. */
  cancel() {
    clearTimeout(this.nextTimer);
    this.hush();
  }
}
