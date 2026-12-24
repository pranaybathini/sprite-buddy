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
  const sendButton = () => panel.element.querySelector<HTMLButtonElement>('button.send')!;
  const say = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    sendButton().click();
  };
  // the expanded view's lines, without the greeting
  const entries = () => [...panel.element.querySelectorAll('.sheet .log .msg:not(:first-child)')];
  const pieces = () => [...panel.element.querySelectorAll('.stack .bubble, .stack .pill')];
  return { panel, input, say, entries, pieces, send: sendButton };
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
    expect(panel.element.querySelector('.stack .bubble.fresh .words')!.textContent).toBe(hostile);
  });

  it('shows a fixed message when the reply fails, and lets the visitor try again', async () => {
    let calls = 0;
    const { say, entries, send } = open(async (_m, onText) => {
      if (++calls === 1) throw new Error('upstream key sk-secret rejected');
      onText('fine now');
    });
    say('hi');
    await vi.waitFor(() => expect(entries()[1].textContent).toContain("Sorry, I couldn't answer that."));
    expect(document.body.textContent).not.toContain('sk-secret');
    expect(send().getAttribute('aria-label')).toBe('Send');
    const retry = [...document.querySelectorAll<HTMLButtonElement>('.chip')].find(
      (b) => b.textContent === 'Try again',
    )!;
    retry.click();
    await vi.waitFor(() => expect(entries().map((e) => e.textContent)).toEqual(['hi', 'fine now']));
    expect(calls).toBe(2);
  });

  it('sends nothing for an empty message, and the button says so', () => {
    const send = vi.fn(async () => {});
    const { say, send: button } = open(send);
    expect(button().disabled).toBe(true);
    say('   ');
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

  it('stops an answer on request, keeps what was said, and drops an empty reply', async () => {
    let write!: (text: string) => void;
    const { say, send, entries, pieces } = open(
      (_m, onText, signal) =>
        new Promise<void>((_, reject) => {
          write = onText;
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        }),
    );
    say('one');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Stop'));
    send().click();
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    expect(entries().map((e) => e.textContent)).toEqual(['one']);
    expect(pieces().some((p) => p.classList.contains('thinking'))).toBe(false);
    say('two');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Stop'));
    write('part');
    send().click();
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    expect(entries().map((e) => e.textContent)).toEqual(['one', 'two', 'part']);
  });

  it('closes on Escape, but not while an input method is composing', () => {
    const close = vi.fn();
    const { input } = open(async () => {}, close);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, isComposing: true }));
    expect(close).not.toHaveBeenCalled();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(close).toHaveBeenCalledOnce();
  });
});

describe('the conversation as speech bubbles', () => {
  it('greets first, and never sends the greeting to the model', async () => {
    const seen: ChatMessage[][] = [];
    const { panel, say, entries } = open(async (m, onText) => {
      seen.push(m);
      onText('ok');
    });
    expect(panel.element.querySelector('.stack .bubble .words')!.textContent).toBe(
      "Hi, I'm Blip. What would you like to know?",
    );
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    expect(seen[0]).toEqual([{ role: 'user', content: 'hi' }]);
  });

  it('uses the greeting the page chose', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { greeting: 'Hey! What are you looking for?' },
    );
    expect(panel.element.querySelector('.stack .words')!.textContent).toBe('Hey! What are you looking for?');
  });

  it('offers suggestions under the greeting, sends one when tapped, and then takes them away', async () => {
    const seen: ChatMessage[][] = [];
    const { panel } = open(
      async (m, onText) => {
        seen.push(m);
        onText('ok');
      },
      () => {},
      { suggestions: ['Explore projects', 'Find an article'] },
    );
    const chips = [...panel.element.querySelectorAll<HTMLButtonElement>('.stack .chip')];
    expect(chips.map((c) => c.textContent)).toEqual(['Explore projects', 'Find an article']);
    chips[0].click();
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    expect(seen[0]).toEqual([{ role: 'user', content: 'Explore projects' }]);
    expect(panel.element.querySelector('.chip')).toBeNull();
  });

  it('shows a thinking bubble until the first words come, with a tail only on the newest reply', async () => {
    let write!: (text: string) => void;
    const { panel, say } = open(
      (_m, onText) =>
        new Promise<void>(() => {
          write = onText;
        }),
    );
    say('hi');
    await vi.waitFor(() => expect(panel.element.querySelector('.stack .bubble.thinking')).toBeTruthy());
    expect(panel.element.querySelector('.stack .pill')!.textContent).toBe('hi');
    write('Hello');
    await vi.waitFor(() => expect(panel.element.querySelector('.stack .bubble.thinking')).toBeNull());
    expect(panel.element.querySelectorAll('.stack .bubble.fresh')).toHaveLength(1);
    expect(panel.element.querySelector('.stack .bubble.fresh .words')!.textContent).toBe('Hello');
  });

  it('keeps the last few pieces in view, quieter the older they are', async () => {
    const { panel, say, send } = open(async (_m, onText) => onText('ok'));
    for (const word of ['a', 'b', 'c']) {
      say(word);
      await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    }
    const shown = [...panel.element.querySelectorAll('.stack .bubble, .stack .pill')];
    expect(shown).toHaveLength(3);
    expect(shown[0].classList.contains('older')).toBe(true);
    expect(shown.at(-1)!.classList.contains('fresh')).toBe(true);
    // nothing is lost: the expanded view still has every line
    expect(panel.element.querySelectorAll('.sheet .log .msg')).toHaveLength(7);
  });

  it('asks on the visitor behalf, such as with the words they searched for', async () => {
    const seen: ChatMessage[][] = [];
    const { panel, entries } = open(async (m, onText) => {
      seen.push(m);
      onText('ok');
    });
    void panel.ask('Tell me about StillTab');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    expect(seen[0]).toEqual([{ role: 'user', content: 'Tell me about StillTab' }]);
  });

  it('lets the pet react: waves, waits, celebrates, and is sorry when it fails', async () => {
    const react = vi.fn<(state: string, ms?: number) => void>();
    const ok = open(
      async (_m, onText) => onText('ok'),
      () => {},
      { react },
    );
    expect(react).toHaveBeenCalledWith('wave', 1500);
    ok.say('hi');
    await vi.waitFor(() => expect(react).toHaveBeenCalledWith('jump'));
    expect(react.mock.calls.map(([state]) => state)).toEqual(['wave', 'waiting', 'running', 'jump']);
    const bad = vi.fn<(state: string, ms?: number) => void>();
    const failing = open(
      () => Promise.reject(new Error('x')),
      () => {},
      { react: bad },
    );
    failing.say('hi');
    await vi.waitFor(() => expect(bad).toHaveBeenCalledWith('failed', 2200));
  });

  it('keeps what the visitor was typing when the view changes', () => {
    const { panel, input } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    input.value = 'half a thought';
    input.dispatchEvent(new Event('input'));
    panel.setView('dialog');
    expect(panel.element.querySelector('input')!.value).toBe('half a thought');
    expect(panel.element.querySelector('input')).toBe(input);
    panel.setView('docked');
    expect(panel.element.querySelector('input')!.value).toBe('half a thought');
  });
});

describe('chat defects found in review', () => {
  it('does not take the bubbles out and put them back while an answer streams', async () => {
    let write!: (text: string) => void;
    let finish!: () => void;
    const { panel, say } = open(
      (_m, onText) =>
        new Promise<void>((resolve) => {
          write = onText;
          finish = resolve;
        }),
    );
    say('hi');
    await vi.waitFor(() => expect(write).toBeTruthy());
    write('one');
    const stack = panel.element.querySelector('.stack')!;
    const before = [...stack.children];
    const moved = vi.fn();
    new MutationObserver(moved).observe(stack, { childList: true });
    write(' two');
    write(' three');
    await Promise.resolve();
    expect([...stack.children]).toEqual(before);
    expect(moved).not.toHaveBeenCalled();
    finish();
  });

  it('does not announce each bubble on its own, only through the log', () => {
    const { panel } = open(async () => {});
    expect(panel.element.querySelector('.stack .bubble')!.hasAttribute('role')).toBe(false);
    expect(panel.element.querySelector('.feed')!.getAttribute('role')).toBe('log');
  });

  it('keeps going when Enter is pressed during an answer, and only the stop button stops it', async () => {
    let signal!: AbortSignal;
    const { panel, say, send, input } = open(
      (_m, _t, s) =>
        new Promise<void>(() => {
          signal = s;
        }),
    );
    say('hi');
    await vi.waitFor(() => expect(signal).toBeTruthy());
    input.value = 'and another thing';
    // Enter presses the form's submit button when it has one, so the Stop button must not be that
    expect(panel.element.querySelector('form [type="submit"]')).toBeNull();
    panel.element.querySelector('form')!.requestSubmit();
    expect(signal.aborted).toBe(false);
    send().click();
    expect(signal.aborted).toBe(true);
  });

  it('forgets a question that was stopped before any answer, so the next one is not sent twice', async () => {
    const seen: ChatMessage[][] = [];
    const { say, send } = open(async (m, onText, signal) => {
      seen.push(m.map((x) => ({ ...x })));
      if (seen.length === 1)
        return new Promise<void>((_, reject) =>
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))),
        );
      onText('ok');
    });
    say('first');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Stop'));
    send().click();
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    say('second');
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    expect(seen[1]).toEqual([{ role: 'user', content: 'second' }]);
  });

  it('offers Try again only on the latest failure, so it never asks the wrong question', async () => {
    let calls = 0;
    const { say, send, panel, entries } = open(async (_m, onText) => {
      if (++calls === 1) throw new Error('x');
      onText('answer two');
    });
    say('one');
    await vi.waitFor(() => expect(panel.element.querySelector('.stack .chip')).toBeTruthy());
    say('two');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    await vi.waitFor(() => expect(entries().map((e) => e.textContent)).toContain('answer two'));
    expect(panel.element.querySelectorAll('.chip')).toHaveLength(0);
  });

  it('keeps the keyboard in the conversation when the view changes', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.element.querySelector<HTMLButtonElement>('.utility .tools .view')!.focus();
    panel.setView('dialog');
    expect(document.activeElement).toBe(panel.element.querySelector('input'));
  });

  it('limits the conversation to the room there is, and to a set size when there is plenty', () => {
    Object.defineProperty(document.documentElement, 'clientWidth', { value: 1000, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: 680, configurable: true });
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place({ top: 200, bottom: 300, left: 900, right: 980, width: 80, height: 100 } as DOMRect);
    const box = () => panel.element.querySelector<HTMLElement>('.stack')!.style;
    expect(box().maxHeight).toBe('200px');
    // with plenty of room it stops growing at a set size
    panel.place({ top: 600, bottom: 660, left: 900, right: 980, width: 80, height: 60 } as DOMRect);
    expect(box().maxHeight).toBe('320px');
  });
});

describe('chat conversation details', () => {
  it("draws the pet's reply as Markdown and the visitor's words as plain text", async () => {
    const { say, entries, panel } = open(async (_m, onText) =>
      onText('Use **npm** and `x`:\n\n```\nnpm i x\n```\n\nSee [docs](https://example.com).'),
    );
    say('<b>hi</b> **no**');
    await vi.waitFor(() => expect(entries()).toHaveLength(2));
    const reply = panel.element.querySelector('.stack .bubble.fresh')!;
    expect(reply.querySelector('strong')?.textContent).toBe('npm');
    expect(reply.querySelector('pre code')?.textContent).toBe('npm i x');
    expect(reply.querySelector('a')?.getAttribute('href')).toBe('https://example.com/');
    const mine = panel.element.querySelector('.stack .pill')!;
    expect(mine.textContent).toBe('<b>hi</b> **no**');
    expect(mine.querySelector('b,strong')).toBeNull();
  });

  it('shows three floating dots while the reply has not started', async () => {
    const { say, panel } = open(() => new Promise<void>(() => {}));
    say('hi');
    await vi.waitFor(() => expect(panel.element.querySelectorAll('.stack .bubble.thinking .dots i')).toHaveLength(3));
  });

  it('keeps the controls in one utility row above the messages, even before there is any history', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    const stack = panel.element.querySelector('.stack')!;
    const row = stack.querySelector('.utility')!;
    expect(stack.firstElementChild).toBe(row);
    expect(row.querySelector('.tools .view')).toBeTruthy();
    expect(row.querySelector('.tools [aria-label="Close chat"]')).toBeTruthy();
    // the history indicator is not drawn until there is history, but the controls are
    expect(row.querySelector<HTMLElement>('.earlier')!.hidden).toBe(true);
    expect(row.querySelector('.tools')!.parentElement).toBe(row);
    // nothing is attached to a bubble or the composer, and the feed holds only messages
    expect(panel.element.querySelector('.bubble .tools, .composer .tools, .feed .tools, .feed .utility')).toBeNull();
    expect(panel.element.querySelector('.feed')!.getAttribute('role')).toBe('log');
  });

  it('leaves the controls where they are while messages stream and history opens', async () => {
    const { panel, say, send } = open(
      async (_m, onText) => onText('ok'),
      () => {},
      { view: 'docked' },
    );
    const row = panel.element.querySelector('.utility')!;
    const tools = row.querySelector('.tools')!;
    const watcher = vi.fn();
    new MutationObserver(watcher).observe(row, { childList: true });
    for (const q of ['one', 'two', 'three']) {
      say(q);
      await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    }
    const earlier = row.querySelector<HTMLButtonElement>('.earlier')!;
    expect(earlier.hidden).toBe(false);
    expect(earlier.textContent).toBe('4 earlier');
    earlier.click();
    expect(panel.element.querySelector('.utility')).toBe(row);
    expect(row.querySelector('.tools')).toBe(tools);
    expect([...row.children].map((c) => c.className)).toEqual(['earlier', 'tools']);
    expect(watcher).not.toHaveBeenCalled();
    expect(row.querySelector('.tools .iconbtn svg')!.getAttribute('width')).toBe('16');
  });

  it('puts the keyboard in the message box after a switch even if the button never took focus', () => {
    // Safari does not focus a button when it is clicked
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    (document.activeElement as HTMLElement | null)?.blur();
    panel.setView('dialog');
    expect(document.activeElement).toBe(panel.element.querySelector('input'));
  });

  it('shows the pieces of a dialog in the dialog view only', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    expect(panel.element.classList.contains('dialog')).toBe(false);
    panel.setView('dialog');
    expect(panel.element.classList.contains('dialog')).toBe(true);
    expect(panel.element.querySelector('.sheet .head .view')).toBeTruthy();
    expect(panel.element.querySelector('.sheet .head [aria-label="Close chat"]')).toBeTruthy();
    panel.setView('docked');
    expect(panel.element.classList.contains('dialog')).toBe(false);
  });

  it("draws the pet's bubbles in the comic shape that suits the moment", async () => {
    let reply = 'A plain answer.';
    const { panel, say, send } = open(
      async (_m, onText) => {
        if (reply === 'fail') throw new Error('x');
        onText(reply);
      },
      () => {},
      { view: 'docked' },
    );
    const newest = () => panel.element.querySelector('.stack .bubble.fresh')!;
    expect(newest().classList.contains('v-round')).toBe(true);
    say('one');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    expect(newest().classList.contains('v-round')).toBe(true);
    reply = 'Yes, it does!';
    say('two');
    await vi.waitFor(() => expect(newest().classList.contains('v-burst')).toBe(true));
    reply = 'fail';
    say('three');
    await vi.waitFor(() => expect(newest().classList.contains('v-jag')).toBe(true));
    reply = 'A long answer that ends loudly, with far too many words to fit in a burst at all, really!';
    panel.element.querySelector<HTMLButtonElement>('.stack .chip')!.click();
    await vi.waitFor(() => expect(newest().classList.contains('v-round')).toBe(true));
  });

  it('picks the shape from the whole reply, even when it arrives in pieces', async () => {
    const { panel, say } = open(
      async (_m, onText) => {
        onText('Yes, ');
        await Promise.resolve();
        onText('it does!');
      },
      () => {},
      { view: 'docked' },
    );
    say('hi');
    await vi.waitFor(() => expect(panel.element.querySelector('.stack .bubble.fresh.v-burst')).toBeTruthy());
    expect(panel.element.querySelector('.stack .bubble.fresh .words')!.textContent).toBe('Yes, it does!');
  });

  it('draws a thought cloud while the answer has not started', async () => {
    const { panel, say } = open(
      () => new Promise<void>(() => {}),
      () => {},
      { view: 'docked' },
    );
    say('hi');
    await vi.waitFor(() => expect(panel.element.querySelector('.stack .bubble.fresh.v-cloud')).toBeTruthy());
  });

  it('folds older messages away and brings them back on request', async () => {
    const { say, panel, send } = open(async (_m, onText) => onText('ok'));
    expect(panel.element.querySelector<HTMLElement>('.earlier')!.hidden).toBe(true);
    for (const q of ['one', 'two', 'three']) {
      say(q);
      await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    }
    const earlier = panel.element.querySelector<HTMLButtonElement>('.earlier')!;
    expect(earlier.textContent).toBe('4 earlier');
    expect(panel.element.querySelectorAll('.stack .bubble, .stack .pill')).toHaveLength(3);
    earlier.click();
    expect(panel.element.querySelectorAll('.stack .bubble, .stack .pill')).toHaveLength(7);
    expect(earlier.textContent).toBe('Hide earlier');
    expect(earlier.getAttribute('aria-expanded')).toBe('true');
    earlier.click();
    expect(panel.element.querySelectorAll('.stack .bubble, .stack .pill')).toHaveLength(3);
  });

  it('keeps the draft and the folded state when the visitor changes view', () => {
    const { panel, input } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    input.value = 'half written';
    panel.setView('dialog');
    panel.setView('docked');
    expect(input.value).toBe('half written');
  });

  it('keeps older messages folded or unfolded when the visitor changes view', async () => {
    const { panel, say, pieces } = open(
      async (_m, onText) => onText('ok'),
      () => {},
      { view: 'docked' },
    );
    for (const [text, count] of [
      ['a', 3],
      ['b', 5],
    ] as const) {
      say(text);
      await vi.waitFor(() => expect(panel.element.querySelectorAll('.log .msg')).toHaveLength(count));
      await vi.waitFor(() => expect(panel.element.querySelector('.send')!.getAttribute('aria-label')).toBe('Send'));
    }
    const thereAndBack = () => {
      panel.setView('dialog');
      panel.setView('docked');
    };
    thereAndBack();
    expect(pieces()).toHaveLength(3);
    panel.element.querySelector<HTMLElement>('.earlier')!.click();
    thereAndBack();
    expect(pieces()).toHaveLength(5);
  });
});

describe('a reply that breaks off', () => {
  const broken = (seen: ChatMessage[][] = []) =>
    open(async (messages, onText) => {
      seen.push(messages.map((m) => ({ ...m })));
      if (seen.length > 1) return onText('A whole answer');
      onText('Half an ans');
      throw new Error('connection lost');
    });

  it('keeps the words that arrived and says that it stopped', async () => {
    const { say, entries } = broken();
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(3));
    expect(entries()[1].textContent).toBe('Half an ans');
    expect(entries()[2].textContent).toContain('Sorry, my answer was cut off.');
  });

  it('replaces the broken answer when the visitor tries again', async () => {
    const seen: ChatMessage[][] = [];
    const { panel, say, entries, send } = broken(seen);
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(3));
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    panel.element.querySelector<HTMLElement>('.log .msg:last-child .chip')!.click();
    await vi.waitFor(() => expect(entries().map((e) => e.textContent)).toEqual(['hi', 'A whole answer']));
    expect(seen[1]).toEqual([{ role: 'user', content: 'hi' }]);
  });

  it('keeps the broken answer in the conversation when the visitor goes on', async () => {
    const seen: ChatMessage[][] = [];
    const { say, entries, send } = broken(seen);
    say('hi');
    await vi.waitFor(() => expect(entries()).toHaveLength(3));
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    say('go on');
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    expect(seen[1].map((m) => m.content)).toEqual(['hi', 'Half an ans', 'go on']);
  });

  it('treats a reply of only blanks as no reply', async () => {
    const { say, entries } = open(async (_m, onText) => onText(' \n'));
    say('hi');
    await vi.waitFor(() => expect(entries()[1]?.textContent).toContain("Sorry, I couldn't answer that."));
  });

  it('tells screen readers to wait until the reply is complete', async () => {
    let finish!: () => void;
    const { panel, say } = open((_m, onText) => {
      onText('Hel');
      return new Promise((resolve) => (finish = resolve));
    });
    const lists = () => [...panel.element.querySelectorAll('[aria-live]')].map((el) => el.getAttribute('aria-busy'));
    say('hi');
    await vi.waitFor(() => expect(lists()).toEqual(['true', 'true']));
    finish();
    await vi.waitFor(() => expect(lists()).toEqual(['false', 'false']));
  });
});

describe('chat views', () => {
  const sheet = (el: HTMLElement) => el.querySelector<HTMLElement>('.sheet')!;
  const viewport = (width: number, height: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { value: width, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: height, configurable: true });
  };
  const anchor = (top: number, bottom: number, left = 900, right = 980) =>
    ({ top, bottom, left, right, width: right - left, height: bottom - top }) as DOMRect;

  it('is a modal dialog over a backdrop in the dialog view', () => {
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'dialog' },
    );
    expect(panel.element.classList.contains('docked')).toBe(false);
    expect(sheet(panel.element).getAttribute('aria-modal')).toBe('true');
  });

  it('is not modal when compact, so the page stays usable', () => {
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
    expect(button.getAttribute('aria-label')).toBe('Expand the conversation');
    button.click();
    expect(onView).toHaveBeenLastCalledWith('dialog');
    const dialog = open(
      async () => {},
      () => {},
      { view: 'dialog', onView },
    );
    const back = dialog.panel.element.querySelector<HTMLButtonElement>('button.view')!;
    expect(back.getAttribute('aria-label')).toBe('Shrink the conversation');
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
    panel.setView('dialog');
    expect(panel.element.classList.contains('docked')).toBe(false);
    expect(sheet(panel.element).getAttribute('aria-modal')).toBe('true');
    expect(panel.element.querySelector('button.view')!.getAttribute('aria-label')).toBe('Shrink the conversation');
    expect(entries().map((e) => e.textContent)).toEqual(['hi', 'ok']);
    expect(sheet(panel.element).contains(panel.element.querySelector('form'))).toBe(true);
  });

  it('rests the bubbles above the buddy and the composer beside it, in the room on its inner side', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(560, 660));
    const stack = panel.element.querySelector<HTMLElement>('.stack')!;
    const composer = panel.element.querySelector<HTMLElement>('.composer')!;
    expect([stack.style.bottom, stack.style.right, stack.style.top, stack.style.width]).toEqual([
      '112px',
      '20px',
      '',
      '328px',
    ]);
    // level with the middle of the buddy, to the left of it
    expect([composer.style.bottom, composer.style.right, composer.style.width]).toEqual(['48px', '108px', '304px']);
    expect(stack.classList.contains('left')).toBe(false);
  });

  it('puts the bubbles on the left when the buddy is on the left, and below when it is near the top', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(20, 120, 20, 100));
    const stack = panel.element.querySelector<HTMLElement>('.stack')!;
    expect([stack.style.top, stack.style.bottom, stack.style.left, stack.style.right]).toEqual([
      '112px',
      '',
      '20px',
      '',
    ]);
    const composer = panel.element.querySelector<HTMLElement>('.composer')!;
    expect([composer.style.left, composer.style.right]).toEqual(['108px', '']);
    expect(composer.classList.contains('left')).toBe(true);
    expect(stack.classList.contains('left')).toBe(true);
    expect(stack.classList.contains('below')).toBe(true);
  });

  it('is never wider than the room beside the buddy', () => {
    viewport(320, 568);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(460, 560, 230, 310));
    expect(panel.element.querySelector<HTMLElement>('.stack')!.style.width).toBe('302px');
  });

  it('puts the composer under a buddy with no room beside it, and keeps it on the screen', () => {
    viewport(320, 568);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    const style = (selector: string) => panel.element.querySelector<HTMLElement>(selector)!.style;
    // in the middle at the bottom, where 100px beside it are too few to write in
    panel.place(anchor(411, 524, 108, 212));
    expect([style('.composer').left, style('.composer').width, style('.composer').bottom]).toEqual([
      '8px',
      '304px',
      '8px',
    ]);
    expect([style('.stack').bottom, style('.stack').right, style('.stack').width]).toEqual(['149px', '108px', '204px']);
    // at the top the bubbles start under the composer instead of under the buddy
    panel.place(anchor(0, 113, 108, 212));
    expect(style('.composer').bottom).toBe('407px');
    expect(style('.stack').top).toBe('161px');
  });

  it('reaches over the buddy in a short window, but never over the composer or the edge', () => {
    viewport(320, 256);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    const style = panel.element.querySelector<HTMLElement>('.stack')!.style;
    panel.place(anchor(80, 200, 200, 304));
    // the composer is from 118 to 162
    expect([style.bottom, style.maxHeight]).toEqual(['146px', '102px']);
    panel.place(anchor(0, 120, 200, 304));
    expect([style.top, style.maxHeight]).toEqual(['112px', '136px']);
  });

  it('draws the bubbles again when the buddy moves to the other side', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'docked' },
    );
    panel.place(anchor(560, 660));
    const before = panel.element.querySelector('.stack .bubble');
    panel.place(anchor(560, 660));
    expect(panel.element.querySelector('.stack .bubble')).toBe(before);
    panel.place(anchor(560, 660, 20, 100));
    expect(panel.element.querySelector('.stack .bubble')).not.toBe(before);
  });

  it('ignores placement in the dialog view', () => {
    viewport(1000, 680);
    const { panel } = open(
      async () => {},
      () => {},
      { view: 'dialog' },
    );
    panel.place(anchor(560, 660));
    expect(panel.element.querySelector<HTMLElement>('.stack')!.style.bottom).toBe('');
  });
});

describe('chat history fold', () => {
  it('folds the history again when something new is asked', async () => {
    const { say, panel, send } = open(async (_m, onText) => onText('ok'));
    for (const q of ['one', 'two', 'three']) {
      say(q);
      await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    }
    panel.element.querySelector<HTMLButtonElement>('.earlier')!.click();
    expect(panel.element.querySelectorAll('.stack .bubble, .stack .pill')).toHaveLength(7);
    say('four');
    await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    expect(panel.element.querySelector('.earlier')!.getAttribute('aria-expanded')).toBe('false');
    expect(panel.element.querySelectorAll('.stack .bubble, .stack .pill')).toHaveLength(3);
  });
});

describe('leaving the chat', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stops watching the size of every bubble, folded ones too', async () => {
    const watching = new Set<object>();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {
          watching.add(this);
        }
        disconnect() {
          watching.delete(this);
        }
      },
    );
    const { panel, say, send } = open(
      async (_m, onText) => onText('ok'),
      () => {},
      { view: 'docked' },
    );
    for (const q of ['one', 'two', 'three']) {
      say(q);
      await vi.waitFor(() => expect(send().getAttribute('aria-label')).toBe('Send'));
    }
    // folded away, a bubble is not watched; the three newest messages hold two
    expect(watching.size).toBe(2);
    panel.element.querySelector<HTMLButtonElement>('.earlier')!.click();
    expect(watching.size).toBe(4);
    panel.destroy();
    expect(watching.size).toBe(0);
  });
});
