// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChatMessage } from '../src/core/chat';
import { chatPanel, type SendChat } from '../src/elements/chat';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = (send: SendChat, close = () => {}) => {
  const panel = chatPanel({ name: 'Blip', send, close });
  document.body.append(panel.element);
  const input = panel.element.querySelector('input')!;
  const say = (text: string) => {
    input.value = text;
    panel.element.querySelector<HTMLButtonElement>('button.send')!.click();
  };
  const entries = () => [...panel.element.querySelectorAll('[role="log"] .msg')];
  return { panel, input, say, entries };
};

describe('chat panel', () => {
  it('shows what the visitor wrote, then the reply as it arrives', async () => {
    const { say, entries } = open(async (_m, onText) => {
      onText('Hel');
      onText('lo');
    });
    say('hi');
    await vi.waitFor(() => expect(entries().map((e) => e.textContent)).toEqual(['hi', 'Hello']));
    expect(entries()[0].classList.contains('me')).toBe(true);
    expect(entries()[1].classList.contains('me')).toBe(false);
  });

  it('keeps the conversation in order for the next message', async () => {
    const seen: ChatMessage[][] = [];
    const { say, entries } = open(async (messages, onText) => {
      seen.push(messages.map((m) => ({ ...m })));
      onText('ok');
    });
    say('one');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    say('two');
    await vi.waitFor(() => expect(entries()).toHaveLength(4));
    expect(seen[1]).toEqual([
      { role: 'user', content: 'one' },
      { role: 'assistant', content: 'ok' },
      { role: 'user', content: 'two' },
    ]);
  });

  it('shows a reply full of markup as plain text', async () => {
    const hostile = '<img src=x onerror=alert(1)><script>alert(2)</script>\u0007';
    const { panel, say, entries } = open(async (_m, onText) => onText(hostile));
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    expect(entries()[1].textContent).toBe(hostile);
    expect(panel.element.querySelector('img, script')).toBeNull();
  });

  it('shows a fixed message when the reply fails, and lets the visitor try again', async () => {
    const { input, say, entries } = open(() => Promise.reject(new Error('upstream key sk-secret rejected')));
    say('hi');
    await vi.waitFor(() => expect(input.disabled).toBe(false));
    expect(entries()[1].textContent).toBe("Sorry, I couldn't answer that. Try again.");
    expect(document.body.textContent).not.toContain('sk-secret');
  });

  it('sends nothing for an empty message', () => {
    const send = vi.fn(async () => {});
    open(send).say('   ');
    expect(send).not.toHaveBeenCalled();
  });

  it('stops the request and ignores late text once it is destroyed', async () => {
    let signal!: AbortSignal;
    let write!: (text: string) => void;
    const { panel, say, entries } = open(
      (_m, onText, s) =>
        new Promise<void>(() => {
          signal = s;
          write = onText;
        }),
    );
    say('hi');
    await vi.waitFor(() => expect(signal).toBeTruthy());
    panel.destroy();
    expect(signal.aborted).toBe(true);
    write('late');
    expect(entries().map((e) => e.textContent)).toEqual(['hi', '']);
  });

  it('closes on Escape', () => {
    const close = vi.fn();
    const { input } = open(async () => {}, close);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(close).toHaveBeenCalledOnce();
  });
});
