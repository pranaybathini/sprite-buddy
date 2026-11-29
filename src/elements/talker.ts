import { readLimited, withTimeout } from '../core/limits';
import { linesFor, parseLines, type Lines } from '../core/paths';
import { h, icon } from './dom';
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

/** Speech bubbles: shows messages and picks lines for the current page. */
export class Talker {
  private lines: Lines = {};
  private bubble?: HTMLElement;
  private nextTimer?: ReturnType<typeof setTimeout>;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private own: string[] = [];
  private source: string | null = null;

  constructor(private host: TalkerHost) {}

  get hasLines() {
    return this.own.length > 0 || Object.keys(this.lines).length > 0;
  }

  get showing() {
    return !!this.bubble;
  }

  /** Fetches a lines file. A slower, older request never replaces a newer one. */
  async load(url: string | null) {
    this.source = url;
    this.lines = {};
    if (!url) return;
    const res = await withTimeout(fetch(url));
    if (!res.ok) throw new Error(`Could not fetch ${url} (${res.status}).`);
    // a lines file is a few kilobytes; stop reading a bigger one, whatever it says about its size
    const lines = parseLines(JSON.parse(await withTimeout(readLimited(res))));
    if (url === this.source) this.lines = lines;
  }

  /** Sets the visitor's own lines, which replace the site's. Returns whether anything changed. */
  setOwn(lines: string[]) {
    const changed = lines.join('\n') !== this.own.join('\n');
    this.own = lines;
    return changed;
  }

  say(message: string, ms = SHOWN_MS) {
    if (!this.host.canShow()) return;
    this.hush();
    const bubble = h(
      'div',
      { class: 'bubble', part: 'bubble', role: 'status' },
      message,
      h('button', { type: 'button', 'aria-label': 'Dismiss message', onclick: () => this.hush() }, icon('close')),
    );
    const anchor = this.host.anchor();
    const rect = anchor.getBoundingClientRect();
    bubble.classList.toggle('left', rect.left + rect.width / 2 < innerWidth / 2);
    bubble.classList.toggle('below', rect.top < 130);
    anchor.append((this.bubble = bubble));
    this.hideTimer = setTimeout(() => this.hush(), ms);
  }

  hush() {
    clearTimeout(this.hideTimer);
    this.bubble?.remove();
    this.bubble = undefined;
  }

  /** Greets the page shortly, then speaks now and then for as long as the visitor stays. */
  schedule(delay = FIRST_LINE_MS, again = false) {
    clearTimeout(this.nextTimer);
    if (!this.hasLines) return;
    this.nextTimer = setTimeout(() => {
      const line = this.pick(again);
      if (line && this.host.canChat()) {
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

  private pick(again: boolean) {
    if (this.own.length) return this.own[Math.floor(Math.random() * this.own.length)];
    const page = linesFor(this.lines, location.pathname);
    const idle = this.lines.idle ?? [];
    const pool = again && idle.length && (!page.length || Math.random() < 0.6) ? idle : page;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
