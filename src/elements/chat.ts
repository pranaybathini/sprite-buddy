import { MAX_CHAT_CHARS, type ChatMessage } from '../core/chat';
import { h, icon } from './dom';

/** Sends the conversation and hands the reply to `onText` as it is written. */
export type SendChat = (messages: ChatMessage[], onText: (text: string) => void, signal: AbortSignal) => Promise<void>;

export interface ChatPanelOptions {
  /** The pet's name, shown at the top. */
  name: string;
  send: SendChat;
  close: () => void;
}

/** Shown for any failure. What the endpoint said is never shown, because it is not ours to trust. */
const FAILED = "Sorry, I couldn't answer that. Try again.";

/**
 * The chat window. Everything in it is text: what the visitor typed and what the endpoint answered.
 * The conversation lives only as long as the window does.
 */
export function chatPanel({ name, send, close }: ChatPanelOptions) {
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
    h(
      'div',
      { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Chat with ${name}` },
      h(
        'div',
        { class: 'bar' },
        icon('messageCircle'),
        h('strong', {}, name),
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
    ),
  );

  return {
    element,
    focus: () => input.focus(),
    /** Stops a reply that is still arriving. Nothing is written to the window after this. */
    destroy() {
      closed = true;
      request?.abort();
    },
  };
}
