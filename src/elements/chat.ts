import { MAX_CHAT_CHARS, type ChatMessage } from '../core/chat';
import type { Settings } from '../core/settings';
import type { PetState } from '../core/types';
import { speechBubble, type BubbleVariant } from './bubble';
import { keepTabInside } from './controls';
import { h, icon } from './dom';
import { renderMarkdown } from './markdown';
import { MARGIN, restBeside } from './rest';

/** Sends the conversation and hands the reply to `onText` as it is written. */
export type SendChat = (messages: ChatMessage[], onText: (text: string) => void, signal: AbortSignal) => Promise<void>;

export type ChatView = Settings['chatView'];

export interface ChatPanelOptions {
  /** The pet's name. */
  name: string;
  send: SendChat;
  close: () => void;
  /** Docked is the compact view: the pet's words as bubbles beside it. Dialog is the expanded reading view. */
  view: ChatView;
  /** Called when the visitor asks for the other view. */
  onView: (view: ChatView) => void;
  /** What the pet says first. It is shown but never sent to the model. */
  greeting?: string;
  /** Short questions offered under the greeting until the visitor writes something. */
  suggestions?: string[];
  /** Lets the pet react to what happens in the conversation. */
  react?: (state: PetState, ms?: number) => void;
}

// room kept around the compact view, and how much of it is worth showing
const WIDTH = 328;
const COMPOSER = 304;
const SHOWN = 3;
/** The tallest the compact conversation grows. */
const STACK = 320;
/** A reply this short that ends with an exclamation mark is drawn as a burst. */
const SHORT = 48;
/** Space between the pet and the composer beside it, and between the pet's head and the newest bubble. */
const BESIDE = 8;
const ABOVE = -8;
/** The room the newest bubble keeps for its tail, as in the styles. */
const TAIL = 28;
/** The height of the composer, the least width it can be written in, and its gap when it goes under the pet. */
const COMPOSER_HEIGHT = 44;
const NARROW_COMPOSER = 144;
const UNDER = 4;
/** The least height the conversation is worth reading in. */
const LEAST_STACK = 120;

/** Shown for any failure. What the endpoint said is never shown, because it is not ours to trust. */
const FAILED = "Sorry, I couldn't answer that.";
/** Shown after the words that did arrive when an answer breaks off. */
const CUT_OFF = 'Sorry, my answer was cut off.';

/** The comic bubble that suits what the pet is saying: a thought cloud, a jagged oops, a burst, or a plain one. */
function moodOf(entry: Entry): BubbleVariant {
  if (entry.kind === 'thinking') return 'cloud';
  if (entry.kind === 'failed') return 'jag';
  return entry.text.length <= SHORT && entry.text.endsWith('!') ? 'burst' : 'round';
}

/**
 * Where the composer goes: beside the pet, level with its middle, in the room that side has. A pet in the middle
 * of a small screen has no such room, so there the composer goes under it, where the dock was.
 */
function composerSpot(anchor: DOMRect, right: boolean, width: number, height: number) {
  const room = (right ? anchor.left : width - anchor.right) - BESIDE - MARGIN;
  if (room >= NARROW_COMPOSER) {
    const top = anchor.top + anchor.height / 2 - COMPOSER_HEIGHT / 2;
    const side = right ? { right: `${width - anchor.left + BESIDE}px` } : { left: `${anchor.right + BESIDE}px` };
    return { beside: true, top, edges: { ...side, width: `${Math.min(COMPOSER, room)}px` } };
  }
  const wide = Math.min(COMPOSER, width - MARGIN * 2);
  const left = Math.max(MARGIN, Math.min(anchor.left + anchor.width / 2 - wide / 2, width - MARGIN - wide));
  const top = Math.min(anchor.bottom + UNDER, height - MARGIN - COMPOSER_HEIGHT);
  return { beside: false, top, edges: { left: `${left}px`, width: `${wide}px` } };
}

/**
 * The edge of the conversation that faces the pet, and the room from there to the edge of the screen. It touches
 * the pet, or the composer when that is under the pet. A window too short for that lets it reach over the pet,
 * but never over the composer.
 */
function stackSpot(anchor: DOMRect, up: boolean, height: number, composer: { beside: boolean; top: number }) {
  if (up) {
    const reach = Math.min(MARGIN + LEAST_STACK, composer.top - BESIDE);
    const bottom = Math.max(anchor.top - ABOVE, reach);
    return { edge: { bottom: `${height - bottom}px` }, room: bottom - MARGIN };
  }
  const under = composer.top + COMPOSER_HEIGHT;
  const reach = Math.max(height - MARGIN - LEAST_STACK, under + BESIDE);
  const top = Math.min(composer.beside ? anchor.bottom + ABOVE : under, reach);
  return { edge: { top: `${top}px` }, room: height - MARGIN - top };
}

/** The last item that matches, searching from the end. */
function latest<T>(items: T[], matches: (item: T) => boolean): T | undefined {
  for (let i = items.length - 1; i >= 0; i--) if (matches(items[i])) return items[i];
}

interface Entry {
  mine: boolean;
  text: string;
  /** `thinking` is a reply that has not started, `failed` one that could not be given. */
  kind: 'say' | 'thinking' | 'failed';
  /** The comic shape its bubble was drawn in. */
  shape?: BubbleVariant;
}

/**
 * The chat. Two views of one conversation: a compact one where the pet's replies are speech bubbles
 * and the visitor's words are small pills, and an expanded dialog for reading. Everything shown is
 * text: what the visitor typed and what the endpoint answered.
 */
export function chatPanel({
  name,
  send,
  close,
  view,
  onView,
  greeting = `Hi, I'm ${name}. What would you like to know?`,
  suggestions = [],
  react = () => {},
}: ChatPanelOptions) {
  const history: ChatMessage[] = [];
  const entries: Entry[] = [{ mine: false, text: greeting, kind: 'say' }];
  const logNodes = new Map<Entry, HTMLElement>();
  const bubbles = new Map<Entry, { entry: HTMLElement; bubble?: ReturnType<typeof speechBubble> }>();
  let request: AbortController | undefined;
  let closed = false;
  let busy = false;
  /** What the visitor asked last, so a failed answer can be asked for again. */
  let lastAsked = '';
  let current = view;
  /** Older messages are folded away until the visitor asks for them. */
  let showAll = false;
  let typedAt = 0;
  let geometry = { up: true, right: true, petWidth: 72 };

  // reachable with the keyboard, so a long conversation can be scrolled with the arrow keys
  const log = h('div', {
    class: 'log',
    role: 'log',
    tabindex: '0',
    'aria-live': 'polite',
    'aria-label': `Chat with ${name}`,
  });
  const feed = h('div', { class: 'feed', role: 'log', 'aria-live': 'polite', 'aria-label': `Chat with ${name}` });
  const input = h('input', {
    type: 'text',
    dir: 'auto',
    'aria-label': 'Your message',
    placeholder: `Ask ${name}…`,
    autocomplete: 'off',
    maxlength: MAX_CHAT_CHARS,
    oninput: () => {
      sync();
      // the pet waits while the visitor writes, without restarting its animation on every key
      if (!busy && Date.now() - typedAt > 1000) react('waiting', 1600);
      typedAt = Date.now();
    },
  });
  const submit = h(
    'button',
    {
      class: 'iconbtn send',
      type: 'submit',
      'aria-label': 'Send',
      onclick: (e: Event) => {
        if (!busy) return;
        e.preventDefault();
        request?.abort();
        // the button is about to be switched off, which would drop the keyboard
        input.focus();
      },
    },
    icon('arrowUp'),
  );

  /** The send button is a stop button while an answer is on its way, and off while there is nothing to send. */
  function sync() {
    submit.disabled = !busy && !input.value.trim();
    // Enter in the box presses the form's submit button, and it must never stop an answer
    submit.type = busy ? 'button' : 'submit';
    submit.setAttribute('aria-label', busy ? 'Stop' : 'Send');
    submit.replaceChildren(icon(busy ? 'square' : 'arrowUp'));
    // a screen reader waits for the whole answer instead of reading it again with every word
    for (const list of [log, feed]) list.setAttribute('aria-busy', String(busy));
  }

  // chips offered under the greeting, gone as soon as the visitor has said something
  const chips: HTMLElement[] = [];
  const makeChips = () => {
    if (!suggestions.length || entries.some((e) => e.mine)) return null;
    const row = h(
      'div',
      { class: 'chips' },
      ...suggestions.map((text) => h('button', { class: 'chip', type: 'button', onclick: () => void ask(text) }, text)),
    );
    chips.splice(0, chips.length, ...chips.filter((r) => r.isConnected));
    chips.push(row);
    return row;
  };

  const appendChips = (into: HTMLElement) => {
    const row = makeChips();
    if (row) into.append(row);
  };

  const retry = () => {
    if (!lastAsked || busy || entries.at(-1)?.kind !== 'failed') return;
    // an answer that broke off is still in the conversation, together with its question
    if (!entries.at(-2)?.mine) history.splice(-2);
    while (!entries.at(-1)!.mine) forget(entries.pop()!);
    void ask(lastAsked, { again: true });
  };
  const retryButton = () =>
    h('button', { class: 'chip', type: 'button', onclick: retry }, icon('rotateCcw', 14), 'Try again');

  function forget(entry: Entry) {
    logNodes.get(entry)?.remove();
    logNodes.delete(entry);
    bubbles.get(entry)?.bubble?.stop();
    bubbles.get(entry)?.entry.remove();
    bubbles.delete(entry);
  }

  /** What an entry says, drawn as text for the visitor and as Markdown for the pet. */
  const content = (entry: Entry): Node[] =>
    entry.mine ? [document.createTextNode(entry.text)] : renderMarkdown(entry.text);

  /** The expanded view's line for an entry. */
  function logLine(entry: Entry) {
    const node = h('div', { class: entry.mine ? 'msg me' : 'msg', dir: 'auto' });
    node.append(...content(entry));
    if (entry === entries[0]) appendChips(node);
    if (entry.kind === 'failed' && entry === entries.at(-1)) node.append(retryButton());
    logNodes.set(entry, node);
    return node;
  }

  /** The compact view's piece for an entry: a pill for the visitor, a speech bubble for the pet. */
  function compactPiece(entry: Entry) {
    const latestReply = latest(entries, (e) => !e.mine) === entry;
    if (entry.mine) return { entry: h('div', { class: 'pill', dir: 'auto' }, entry.text) };
    const thinking = entry.kind === 'thinking';
    entry.shape = moodOf(entry);
    const bubble = speechBubble(thinking ? '' : entry.text, {
      ...geometry,
      variant: entry.shape,
      tail: latestReply,
      format: renderMarkdown,
    });
    if (thinking) bubble.setContent([h('span', { class: 'dots' }, h('i'), h('i'), h('i'))]);
    if (entry === entries[0]) appendChips(bubble.text);
    if (entry.kind === 'failed' && entry === entries.at(-1)) bubble.text.append(retryButton());
    bubble.element.classList.toggle('thinking', thinking);
    // the chat is announced by its log, not by each bubble
    bubble.element.removeAttribute('role');
    return { entry: bubble.element, bubble };
  }

  /** Brings both views up to date with one entry, and keeps the newest few bubbles in order. */
  function paint(entry: Entry, rebuild = false) {
    const line = logNodes.get(entry);
    if (!line || rebuild) {
      const fresh = logLine(entry);
      if (line) line.replaceWith(fresh);
      else log.append(fresh);
    }
    const piece = bubbles.get(entry);
    if (!piece || rebuild) {
      piece?.bubble?.stop();
      const fresh = compactPiece(entry);
      if (piece) piece.entry.replaceWith(fresh.entry);
      bubbles.set(entry, fresh);
    } else piece.bubble?.setText(entry.text);
    arrange();
  }

  /** Newest bubble prominent with a tail, older ones quieter and smaller, at most a few on screen. */
  function arrange() {
    const visible = showAll ? entries : entries.slice(-SHOWN);
    const latestReply = latest(entries, (e) => !e.mine);
    const nodes: HTMLElement[] = [];
    for (const entry of entries) {
      const piece = bubbles.get(entry);
      if (!piece) continue;
      const age = entries.length - 1 - entries.indexOf(entry);
      piece.entry.classList.toggle('old', age === 1 || (age === 2 && entry !== latestReply));
      piece.entry.classList.toggle('older', age >= 2 && entry !== latestReply);
      piece.entry.classList.toggle('fresh', entry === latestReply);
      if (visible.includes(entry)) nodes.push(piece.entry);
      else {
        piece.entry.remove();
        piece.bubble?.stop();
      }
    }
    const hidden = entries.length - visible.length;
    earlier.hidden = entries.length <= SHOWN;
    earlier.setAttribute('aria-expanded', String(showAll));
    earlier.replaceChildren(icon(showAll ? 'chevronUp' : 'clock', 14), showAll ? 'Hide earlier' : `${hidden} earlier`);
    // only touch the page when what is shown changed: a node taken out and put back replays its entrance
    // a reply that grows while it streams must not count as the visitor having scrolled up
    const following = spots.feed.bottom;
    if (nodes.length !== feed.children.length || nodes.some((n, i) => n !== feed.children[i])) {
      feed.replaceChildren(...nodes);
    }
    perch();
    // keep up with the newest message, unless the visitor has scrolled away to read
    // a backwards list counts from its other end, so it needs to be held still while a reply grows
    if (following || backwards(feed)) restore(feed, 'feed');
    if (current === 'docked') for (const e of visible) bubbles.get(e)?.bubble?.start();
  }

  /**
   * Sits the controls on the outline of the bubble at the far end. When the messages scroll there is no
   * outline in view, so the controls stay off them and never cover words.
   */
  function perch() {
    stack.classList.toggle('perched', !!feed.firstElementChild?.classList.contains('bubble'));
    // only a full stack scrolls; Safari counts an outline that is about to be redrawn in a list's scroll height
    if (stack.offsetHeight >= parseFloat(stack.style.maxHeight)) stack.classList.remove('perched');
  }

  /**
   * Below the pet the feed runs backwards: the newest message is at its top, and scrolling counts down from the
   * oldest. A place in it is measured from the newest message, because Safari miscounts its whole height.
   */
  const backwards = (el: HTMLElement) => el === feed && stack.classList.contains('below');
  const newest = (el: HTMLElement) => el.lastElementChild as HTMLElement;
  const start = (el: HTMLElement) => (backwards(el) ? newest(el).offsetTop - el.offsetTop : 0);
  const depth = (el: HTMLElement) => el.scrollTop - start(el);
  /** The depth that shows the newest words, which are at the end of the newest message. */
  const newestDepth = (el: HTMLElement) =>
    backwards(el) ? Math.max(-TAIL, newest(el).offsetHeight - el.clientHeight) : el.scrollHeight - el.clientHeight;
  const nearNewest = (el: HTMLElement) =>
    backwards(el) ? Math.abs(depth(el) - newestDepth(el)) < 40 : newestDepth(el) - depth(el) < 40;
  /** How deep each list was last scrolled, and whether it was following the newest message. */
  const spots = { log: { top: 0, bottom: true }, feed: { top: 0, bottom: true } };
  const remember = (el: HTMLElement, key: keyof typeof spots) =>
    el.addEventListener('scroll', () => {
      if (el.clientHeight) spots[key] = { top: depth(el), bottom: nearNewest(el) };
    });
  const restore = (el: HTMLElement, key: keyof typeof spots) => {
    el.scrollTop = start(el) + (spots[key].bottom ? newestDepth(el) : spots[key].top);
  };
  remember(log, 'log');
  remember(feed, 'feed');

  const earlier = h('button', {
    class: 'earlier',
    type: 'button',
    hidden: true,
    onclick: () => {
      showAll = !showAll;
      arrange();
    },
  });

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  async function ask(text: string, { again = false } = {}) {
    if (busy || closed) return;
    // a new question brings the conversation back to its newest few messages
    showAll = false;
    // asking something takes the visitor back to the newest messages
    spots.feed.bottom = spots.log.bottom = true;
    for (const row of chips.splice(0)) row.remove();
    lastAsked = text;
    history.push({ role: 'user', content: text });
    const mine: Entry = { mine: true, text, kind: 'say' };
    const reply: Entry = { mine: false, text: '', kind: 'thinking' };
    if (!again) entries.push(mine);
    entries.push(reply);
    // the bubble that used to be the latest reply loses its tail, so it is drawn again
    for (const e of entries.slice(0, -1)) if (!e.mine) paint(e, true);
    if (!again) paint(mine);
    paint(reply);
    scrollDown();
    const sent = (request = new AbortController());
    busy = true;
    sync();
    // the chip or button that was pressed may be gone by now
    input.focus();
    react('running', 120_000);
    const stick = () => log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    try {
      await send(
        [...history],
        (chunk) => {
          if (sent.signal.aborted) return;
          const follow = stick();
          reply.text += chunk;
          if (!reply.text.trim()) return;
          const first = reply.kind === 'thinking';
          reply.kind = 'say';
          logNodes.get(reply)?.replaceChildren(...content(reply));
          paint(reply, first);
          if (follow) scrollDown();
        },
        sent.signal,
      );
      if (reply.text.trim()) {
        history.push({ role: 'assistant', content: reply.text });
        // the shape depends on the whole reply, which was not known when its first words arrived
        if (!sent.signal.aborted && moodOf(reply) !== reply.shape) paint(reply, true);
        react('jump');
      } else fail(reply);
    } catch {
      if (!sent.signal.aborted) fail(reply);
    }
    if (sent.signal.aborted) {
      // stopped: keep what was said, drop an empty reply
      if (!closed && !reply.text.trim()) {
        history.pop();
        entries.splice(entries.indexOf(reply), 1);
        forget(reply);
        arrange();
      } else if (reply.text.trim()) history.push({ role: 'assistant', content: reply.text });
      if (!closed) react('idle');
    }
    busy = false;
    sync();
  }

  function fail(reply: Entry) {
    if (reply.text.trim()) {
      // what arrived stays, and the pet says that there should have been more
      history.push({ role: 'assistant', content: reply.text });
      const note: Entry = { mine: false, text: CUT_OFF, kind: 'failed' };
      entries.push(note);
      paint(reply, true);
      paint(note);
    } else {
      history.pop();
      reply.kind = 'failed';
      reply.text = FAILED;
      paint(reply, true);
    }
    react('failed', 2200);
  }

  const swap = (className: string) =>
    h('button', {
      class: `iconbtn ${className}`,
      type: 'button',
      onclick: () => onView(current === 'docked' ? 'dialog' : 'docked'),
    });
  const swapButtons = [swap('view'), swap('view')];
  const closeButton = () =>
    h('button', { class: 'iconbtn close', type: 'button', 'aria-label': 'Close chat', onclick: close }, icon('x'));
  const tools = h('div', { class: 'tools' }, swapButtons[1], closeButton());
  /** Everything about the conversation as a whole sits in this one row above the messages. */
  const utility = h('div', { class: 'utility' }, earlier, tools);
  const stack = h('div', { class: 'stack' }, utility, feed);
  const form = h(
    'form',
    {
      class: 'bar',
      onsubmit: (e: Event) => {
        e.preventDefault();
        if (busy) return;
        const text = input.value.trim();
        if (!text || closed) return;
        input.value = '';
        sync();
        void ask(text);
      },
    },
    input,
    submit,
  );
  const sheet = h(
    'div',
    { class: 'sheet', role: 'dialog', 'aria-label': `Chat with ${name}` },
    h('div', { class: 'bar head' }, icon('messageCircle'), h('strong', {}, name), swapButtons[0], closeButton()),
    log,
  );

  /** Shows the view that is current. The conversation and the draft are not touched. */
  function show(keepKeyboard = false) {
    const docked = current === 'docked';
    const root = element.getRootNode() as Document | ShadowRoot;
    const hadFocus = element.contains(root.activeElement);
    element.className = docked ? 'mage docked' : 'mage dialog';
    if (docked) sheet.removeAttribute('aria-modal');
    else sheet.setAttribute('aria-modal', 'true');
    form.className = docked ? 'composer' : 'bar';
    (docked ? element : sheet).append(form);

    for (const b of swapButtons) {
      b.setAttribute('aria-label', docked ? 'Expand the conversation' : 'Shrink the conversation');
      b.replaceChildren(icon(docked ? 'maximize2' : 'minimize2'));
    }
    if (!docked) frame({}, {});
    arrange();
    // a list that was hidden starts at the top again, so put each back where the visitor left it
    restore(docked ? feed : log, docked ? 'feed' : 'log');
    // the button that was pressed may have just been hidden, so keep the keyboard on the conversation
    // Safari does not focus a button when it is clicked, so a switch the visitor asked for keeps the keyboard too
    if (hadFocus || keepKeyboard) input.focus();
  }

  type Edges = Partial<Record<'left' | 'right' | 'top' | 'bottom' | 'width' | 'maxHeight', string>>;

  /** Puts the bubbles and the composer at their edges. The composer sits beside the pet, the bubbles above it. */
  function frame(bubbleEdges: Edges, composerEdges: Edges = {}) {
    const reset = { left: '', right: '', top: '', bottom: '', width: '', maxHeight: '' };
    Object.assign(stack.style, reset, bubbleEdges);
    Object.assign(form.style, reset, composerEdges);
  }

  const element = h(
    'div',
    {
      class: 'mage',
      part: 'chat',
      onkeydown: (e: KeyboardEvent) => {
        if (e.key === 'Tab' && current === 'dialog') keepTabInside(sheet, e);
        if (e.key !== 'Escape' || e.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        close();
      },
    },
    h('button', { class: 'backdrop', type: 'button', tabindex: '-1', 'aria-label': 'Close chat', onclick: close }),
    sheet,
    stack,
  );
  for (const entry of entries) paint(entry);
  sync();
  show();
  react('wave', 1500);

  return {
    element,
    focus: () => input.focus(),
    /** Asks something on the visitor's behalf, such as the words they searched for. */
    ask: (text: string) => ask(text.slice(0, MAX_CHAT_CHARS)),
    /** Changes between the compact view and the dialog without losing the conversation or the draft. */
    setView(next: ChatView) {
      if (next === current) return;
      current = next;
      show(true);
    },
    /**
     * Compact view only: rests the bubbles above the pet, or below it when there is no room above, on the
     * side the pet is on, with the composer where the dock was. Draws the bubbles again if that side changed.
     */
    place(anchor: DOMRect) {
      if (current !== 'docked') return;
      const { width, height, right, up, wide, side } = restBeside(anchor, {
        widest: WIDTH,
        // a narrow column is better than a wide one away from the pet, where no tail would reach it
        narrowest: 120,
        above: 150,
      });
      const petWidth = anchor.width || 72;
      // the list turns around, so a place in it means nothing any more
      if (up !== geometry.up) spots.feed.bottom = true;
      if (right !== geometry.right || up !== geometry.up || petWidth !== geometry.petWidth) {
        geometry = { up, right, petWidth };
        for (const e of showAll ? entries : entries.slice(-SHOWN)) paint(e, true);
      }
      stack.classList.toggle('below', !up);
      stack.classList.toggle('left', !right);
      form.classList.toggle('left', !right);
      const composer = composerSpot(anchor, right, width, height);
      const { edge, room } = stackSpot(anchor, up, height, composer);
      frame(
        // no taller than its messages, so the controls rest on the conversation instead of floating over it
        { ...side, ...edge, width: `${wide}px`, maxHeight: `${Math.min(STACK, room)}px` },
        { ...composer.edges, bottom: `${height - composer.top - COMPOSER_HEIGHT}px` },
      );
      perch();
      // the list has no height of its own to scroll in until it is placed
      restore(feed, 'feed');
    },
    /** Stops a reply that is still arriving. Nothing is written to the window after this. */
    destroy() {
      closed = true;
      request?.abort();
      for (const { bubble } of bubbles.values()) bubble?.stop();
    },
  };
}
