// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindGestures, type GestureHost } from '../src/elements/gestures';
import { Talker, type TalkerHost } from '../src/elements/talker';
import { Walker, type WalkerHost } from '../src/elements/walker';
import { serve } from './helpers';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  document.body.innerHTML = '';
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Walker', () => {
  interface Spy extends WalkerHost {
    x: number;
  }
  const host = (over: Partial<WalkerHost> = {}) => {
    const h: Spy = {
      x: 0,
      enabled: () => true,
      busy: () => false,
      position: () => ({ x: h.x, y: -5 }),
      room: () => 500,
      move: vi.fn((x: number) => (h.x = x)),
      animate: vi.fn(),
      arrived: vi.fn(),
      ...over,
    };
    return h;
  };

  it('walks to a new spot, saves it and plans another walk', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const h = host();
    const walker = new Walker(h);
    walker.schedule();
    vi.advanceTimersByTime(9000);
    expect(walker.walking).toBe(true);
    expect(h.animate).toHaveBeenLastCalledWith('runLeft');
    vi.advanceTimersByTime(2500);
    expect(h.x).toBe(-250);
    expect(h.animate).toHaveBeenLastCalledWith('idle');
    expect(h.arrived).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
  });

  it('stays put when busy, cramped or switched off', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    for (const over of [{ busy: () => true }, { room: () => 30 }, { enabled: () => false }]) {
      const h = host(over);
      const walker = new Walker(h);
      walker.schedule();
      vi.advanceTimersByTime(30_000);
      expect(h.move).not.toHaveBeenCalled();
      walker.cancel();
    }
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the spot where it was interrupted', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const h = host();
    const walker = new Walker(h);
    walker.schedule();
    vi.advanceTimersByTime(11_800);
    walker.stop();
    expect(h.arrived).toHaveBeenCalledOnce();
    expect(h.x).toBeLessThan(0);
    expect(h.x).toBeGreaterThan(-450);
    walker.cancel();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Talker', () => {
  const make = (over: Partial<TalkerHost> = {}) => {
    const anchor = document.body.appendChild(document.createElement('div'));
    const host = { anchor: () => anchor, canShow: () => true, canChat: () => true, spoke: vi.fn(), ...over };
    return { anchor, host, talker: new Talker(host) };
  };

  it('greets the page, then speaks idle lines, as text', async () => {
    vi.stubGlobal('fetch', serve({ '/l.json': { '*': ['<b>hi</b>'], idle: ['still here'] } }));
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { anchor, host, talker } = make();
    await talker.load('/l.json');
    talker.schedule();
    vi.advanceTimersByTime(1800);
    expect(anchor.querySelector('.bubble')!.textContent).toBe('<b>hi</b>');
    expect(anchor.querySelector('b')).toBeNull();
    vi.advanceTimersByTime(9000);
    expect(talker.showing).toBe(false);
    vi.advanceTimersByTime(30_000);
    expect(anchor.textContent).toBe('still here');
    expect(host.spoke).toHaveBeenCalledTimes(2);
    talker.cancel();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('layers the site, the pet and the visitor, the latest replacing the same page', async () => {
    vi.stubGlobal(
      'fetch',
      serve({ '/site.json': { '/': ['site'], '*': ['site any'] }, '/pet.json': { '/': ['pet'] } }),
    );
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { anchor, talker } = make();
    await talker.load('/site.json');
    await talker.loadPet('/pet.json');
    talker.schedule();
    vi.advanceTimersByTime(1800);
    expect(anchor.querySelector('.text')!.textContent).toBe('pet');
    expect(talker.setOwn({ '/': ['<i>mine</i>'] })).toBe(true);
    expect(talker.setOwn({ '/': ['<i>mine</i>'] })).toBe(false);
    talker.schedule();
    vi.advanceTimersByTime(1800);
    expect(anchor.querySelector('.text')!.textContent).toBe('<i>mine</i>');
    expect(anchor.querySelector('i')).toBeNull();
    await talker.loadPet(null);
    expect(talker.hasLines).toBe(true);
    talker.cancel();
  });

  it('draws a different comic style for each line, around text only', () => {
    const { anchor, talker } = make();
    const styles = new Set<string>();
    for (let i = 0; i < 12; i++) {
      talker.say('hello');
      const bubble = anchor.querySelector('.bubble')!;
      styles.add(
        `${bubble.classList.contains('wide')}${bubble.classList.contains('centered')}${(bubble.querySelector('.text') as HTMLElement).style.padding}`,
      );
      expect(bubble.querySelector('script, img')).toBeNull();
    }
    expect(styles.size).toBeGreaterThan(2);
    talker.cancel();
  });

  it('says nothing when it may not, and can be dismissed', () => {
    const quiet = make({ canShow: () => false });
    quiet.talker.say('no');
    expect(quiet.talker.showing).toBe(false);
    const { anchor, talker } = make();
    talker.say('yes');
    anchor.querySelector('button')!.click();
    expect(talker.showing).toBe(false);
  });

  it('keeps the newest file when an older one arrives late, and reports a missing one', async () => {
    let release = () => {};
    vi.stubGlobal('fetch', async (url: string) => {
      if (url === '/slow.json') await new Promise<void>((done) => (release = done));
      return url === '/gone.json' ? new Response('', { status: 404 }) : new Response(JSON.stringify({ '*': [url] }));
    });
    const { talker, anchor } = make();
    const slow = talker.load('/slow.json');
    await talker.load('/new.json');
    release();
    await slow;
    talker.schedule();
    vi.advanceTimersByTime(1800);
    expect(anchor.textContent).toBe('/new.json');
    await expect(talker.load('/gone.json')).rejects.toThrow(/404/);
    expect(talker.hasLines).toBe(false);
    talker.cancel();
  });
});

describe('gestures', () => {
  const setup = (movable = true) => {
    const button = document.createElement('button');
    let at = { x: 0, y: 0 };
    const host = {
      movable: () => movable,
      position: () => at,
      move: vi.fn((x: number, y: number) => (at = { x, y })),
      grab: vi.fn(),
      dragStart: vi.fn(),
      animate: vi.fn(),
      save: vi.fn(),
      home: vi.fn(),
      click: vi.fn(),
      hover: vi.fn(),
    } satisfies GestureHost;
    const gestures = bindGestures(button, host);
    const pointer = (type: string, x: number, y = 0) =>
      button.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: 0 }));
    return { button, host, gestures, pointer };
  };

  it('drags past a small slop and does not count the drag as a click', () => {
    const { button, host, gestures, pointer } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 102);
    expect(host.dragStart).not.toHaveBeenCalled();
    pointer('pointermove', 60, -30);
    expect(gestures.dragging).toBe(true);
    expect(host.move).toHaveBeenLastCalledWith(-40, -30);
    expect(host.animate).toHaveBeenLastCalledWith('runLeft');
    pointer('pointermove', 90);
    expect(host.animate).toHaveBeenLastCalledWith('runRight');
    pointer('pointerup', 90);
    expect(host.save).toHaveBeenCalledOnce();
    button.click();
    expect(host.click).not.toHaveBeenCalled();
    button.click();
    expect(host.click).toHaveBeenCalledOnce();
  });

  it('moves by keyboard', () => {
    const { button, host } = setup();
    const key = (k: string, shiftKey = false) =>
      button.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey }));
    key('ArrowLeft');
    key('ArrowUp', true);
    expect(host.position()).toEqual({ x: -16, y: -64 });
    key('Home');
    expect(host.home).toHaveBeenCalledOnce();
    key('a');
    expect(host.save).toHaveBeenCalledTimes(2);
    key('h');
    expect(host.save).toHaveBeenCalledTimes(2);
  });

  it('keeps an inline pet still but clickable', () => {
    const { button, host, pointer } = setup(false);
    pointer('pointerdown', 0);
    pointer('pointermove', 200);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    button.click();
    expect(host.move).not.toHaveBeenCalled();
    expect(host.click).toHaveBeenCalledOnce();
  });
});
