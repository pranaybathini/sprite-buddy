// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChatMessage } from '../src/core/chat';
import { chatPanel, type SendChat } from '../src/elements/chat';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = (send: SendChat, close = () => {}, extra: Partial<Parameters<typeof chatPanel>[0]> = {}) => {
  const panel = chatPanel({ name: 'Blip', send, close, view: 'dialog', onView: () => {}, ...extra });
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

describe('chat views', () => {
  const sheet = (el: HTMLElement) => el.querySelector<HTMLElement>('.sheet')!;
  const viewport = (width: number, height: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { value: width, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: height, configurable: true });
  };
  const anchor = (top: number, bottom: number, left = 900, right = 980) => ({ top, bottom, left, right }) as DOMRect;

  it('is a modal dialog over a backdrop in the dialog view', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'dialog' },
    );
    expect(panel.element.classList.contains('docked')).toBe(false);
    expect(sheet(panel.element).getAttribute('aria-modal')).toBe('true');
  });

  it('is not modal when docked, so the page stays usable', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    expect(panel.element.classList.contains('docked')).toBe(true);
    expect(sheet(panel.element).hasAttribute('aria-modal')).toBe(false);
  });

  it('offers a button that asks for the other view', () => {
    const onView = vi.fn();
    const docked = open(
      async () => {},
      () => {},
      { view: 'docked', onView },
    );
    const button = docked.panel.element.querySelector<HTMLButtonElement>('button.view')!;
    expect(button.getAttribute('aria-label')).toBe('Open as a dialog');
    button.click();
    expect(onView).toHaveBeenLastCalledWith('dialog');
    const dialog = open(
      async () => {},
      () => {},
      { view: 'dialog', onView },
    );
    const back = dialog.panel.element.querySelector<HTMLButtonElement>('button.view')!;
    expect(back.getAttribute('aria-label')).toBe('Dock next to the buddy');
    back.click();
    expect(onView).toHaveBeenLastCalledWith('docked');
  });

  it('changes view in place and keeps the conversation', async () => {
    const { panel, say, entries } = open(
      async (_m, onText) => onText('ok'),
      () => {},
      { view: 'docked' },
    );
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    const log = panel.element.querySelector('[role="log"]');
    panel.setView('dialog');
    expect(panel.element.classList.contains('docked')).toBe(false);
    expect(sheet(panel.element).getAttribute('aria-modal')).toBe('true');
    expect(panel.element.querySelector('button.view')!.getAttribute('aria-label')).toBe('Dock next to the buddy');
    expect(panel.element.querySelector('[role="log"]')).toBe(log);
    expect(entries().map((e) => e.textContent)).toEqual(['hi', 'ok']);
  });

  it('rests above the buddy and grows upward when there is room', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(560, 660));
    const style = sheet(panel.element).style;
    expect([style.bottom, style.right, style.top, style.maxHeight]).toEqual(['132px', '20px', '', '540px']);
  });

  it('goes below the buddy when it is near the top of the page', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(20, 120));
    const style = sheet(panel.element).style;
    expect([style.top, style.bottom, style.maxHeight]).toEqual(['132px', '', '540px']);
  });

  it('becomes a sheet along the bottom on a narrow screen', () => {
    viewport(400, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(560, 660, 300, 380));
    const style = sheet(panel.element).style;
    expect([style.left, style.right, style.bottom]).toEqual(['8px', '8px', '8px']);
  });

  it('ignores placement in the dialog view', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'dialog' },
    );
    panel.place(anchor(560, 660));
    expect(sheet(panel.element).style.bottom).toBe('');
  });
});
