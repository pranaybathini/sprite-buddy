import { MAX_CHAT_CHARS, type ChatMessage } from '../core/chat';
import type { Settings } from '../core/settings';
import { h, icon } from './dom';

/** Sends the conversation and hands the reply to `onText` as it is written. */
export type SendChat = (messages: ChatMessage[], onText: (text: string) => void, signal: AbortSignal) => Promise<void>;

export type ChatView = Settings['chatView'];

export interface ChatPanelOptions {
  /** The pet's name, shown at the top. */
  name: string;
  send: SendChat;
  close: () => void;
  /** Docked rests next to the buddy and leaves the page usable; dialog opens over the page. */
  view: ChatView;
  /** Called when the visitor asks for the other view. */
  onView: (view: ChatView) => void;
}

// room kept around the docked window, and the least height worth showing it at
const MARGIN = 8;
const GAP = 12;
const WIDTH = 352;
const MIN_ROOM = 220;
const NARROW = 480;

/** Shown for any failure. What the endpoint said is never shown, because it is not ours to trust. */
const FAILED = "Sorry, I couldn't answer that. Try again.";

/**
 * The chat window. Everything in it is text: what the visitor typed and what the endpoint answered.
 * The conversation lives only as long as the window does.
 */
export function chatPanel({ name, send, close, view, onView }: ChatPanelOptions) {
  const history: ChatMessage[] = [];
  const log = h('div', { class: 'log', role: 'log', 'aria-live': 'polite', 'aria-label': `Chat with ${name}` });
  const input = h('input', {
    type: 'text',
    'aria-label': 'Your message',
    placeholder: `Say something to ${name}…`,
    autocomplete: 'off',
    maxlength: MAX_CHAT_CHARS,
  });
  const submit = h('button', { class: 'iconbtn send', type: 'submit', 'aria-label': 'Send' }, icon('cornerDownLeft'));
  let request: AbortController | undefined;
  let closed = false;
  let current = view;

  const add = (text: string, mine: boolean) => {
    const entry = h('div', { class: mine ? 'msg me' : 'msg' }, text);
    log.append(entry);
    log.scrollTop = log.scrollHeight;
    return entry;
  };

  async function ask(text: string) {
    history.push({ role: 'user', content: text });
    add(text, true);
    const reply = add('', false);
    const sent = (request = new AbortController());
    let said = '';
    input.disabled = submit.disabled = true;
    try {
      await send(
        [...history],
        (chunk) => {
          if (sent.signal.aborted) return;
          said += chunk;
          reply.textContent = said;
          log.scrollTop = log.scrollHeight;
        },
        sent.signal,
      );
      if (said) history.push({ role: 'assistant', content: said });
    } catch {
      if (sent.signal.aborted) return;
      history.pop();
      reply.textContent = FAILED;
    }
    input.disabled = submit.disabled = false;
    input.focus();
  }

  const swap = h('button', {
    class: 'iconbtn view',
    type: 'button',
    onclick: () => onView(current === 'docked' ? 'dialog' : 'docked'),
  });
  const sheet = h(
    'div',
    { class: 'sheet', role: 'dialog', 'aria-label': `Chat with ${name}` },
    h(
      'div',
      { class: 'bar head' },
      icon('messageCircle'),
      h('strong', {}, name),
      swap,
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': 'Close chat', onclick: close }, icon('x')),
    ),
    log,
    h(
      'form',
      {
        class: 'bar',
        onsubmit: (e: Event) => {
          e.preventDefault();
          const text = input.value.trim();
          if (!text || closed || input.disabled) return;
          input.value = '';
          void ask(text);
        },
      },
      input,
      submit,
    ),
  );

  /** Draws the window for the current view. The conversation is not touched. */
  function show() {
    const docked = current === 'docked';
    element.className = docked ? 'mage docked' : 'mage';
    if (docked) sheet.removeAttribute('aria-modal');
    else sheet.setAttribute('aria-modal', 'true');
    swap.setAttribute('aria-label', docked ? 'Open as a dialog' : 'Dock next to the buddy');
    swap.replaceChildren(icon(docked ? 'maximize2' : 'minimize2'));
    if (!docked) frame({});
  }

  /** Puts the window at the given edges and clears the others. */
  function frame(edges: Partial<Record<'left' | 'right' | 'top' | 'bottom' | 'width' | 'maxHeight', string>>) {
    Object.assign(sheet.style, { left: '', right: '', top: '', bottom: '', width: '', maxHeight: '', ...edges });
  }

  const element = h(
    'div',
    {
      class: 'mage',
      part: 'chat',
      onkeydown: (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        close();
      },
    },
    h('button', { class: 'backdrop', type: 'button', tabindex: '-1', 'aria-label': 'Close chat', onclick: close }),
    sheet,
  );
  show();

  return {
    element,
    focus: () => input.focus(),
    /** Changes between the docked window and the dialog without losing the conversation. */
    setView(next: ChatView) {
      if (next === current) return;
      current = next;
      show();
    },
    /**
     * Docked only: rests the window above the buddy, or below it when there is no room above, and as a
     * sheet along the bottom on a narrow screen. Anchored at its edge, so it grows away from the buddy.
     */
    place(anchor: DOMRect) {
      if (current !== 'docked') return;
      const { clientWidth: width, clientHeight: height } = document.documentElement;
      if (width < NARROW) {
        const edge = `${MARGIN}px`;
        return frame({
          left: edge,
          right: edge,
          bottom: edge,
          width: 'auto',
          maxHeight: `${Math.round(height * 0.6)}px`,
        });
      }
      const right = `${Math.min(Math.max(width - anchor.right, MARGIN), width - WIDTH - MARGIN)}px`;
      const above = anchor.top - GAP - MARGIN;
      const below = height - anchor.bottom - GAP - MARGIN;
      if (above >= MIN_ROOM) return frame({ right, bottom: `${height - anchor.top + GAP}px`, maxHeight: `${above}px` });
      if (below >= MIN_ROOM) return frame({ right, top: `${anchor.bottom + GAP}px`, maxHeight: `${below}px` });
      frame({ right, bottom: `${MARGIN}px`, maxHeight: `${height - MARGIN * 2}px` });
    },
    /** Stops a reply that is still arriving. Nothing is written to the window after this. */
    destroy() {
      closed = true;
      request?.abort();
    },
  };
}
