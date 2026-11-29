// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EXTRAS_KEY,
  MAX_EXTRAS,
  defineSetting,
  getSetting,
  listSettings,
  onSetting,
  setSetting,
} from '../src/core/extras';
import { resetSettings } from '../src/core/settings';

const confetti = { id: 'confetti', label: 'Confetti', type: 'toggle', default: true } as const;
const voice = {
  id: 'voice',
  label: 'Voice',
  type: 'choice',
  choices: [
    { value: 'soft', label: 'Soft' },
    { value: 'loud', label: 'Loud' },
  ],
  default: 'soft',
} as const;

const removers: (() => void)[] = [];
const define = (...args: Parameters<typeof defineSetting>) => {
  const remove = defineSetting(...args);
  removers.push(remove);
  return remove;
};

afterEach(() => {
  while (removers.length) removers.pop()!();
  resetSettings();
  localStorage.clear();
});

describe('defineSetting', () => {
  it('gives the default until the visitor chooses', () => {
    define(confetti);
    define(voice);
    expect(getSetting('confetti')).toBe(true);
    expect(getSetting('voice')).toBe('soft');
  });

  it('keeps what the visitor chose and tells the listeners', () => {
    define(voice);
    const seen = vi.fn();
    const off = onSetting('voice', seen);
    setSetting('voice', 'loud');
    expect(getSetting('voice')).toBe('loud');
    expect(seen).toHaveBeenCalledWith('loud');
    off();
    setSetting('voice', 'soft');
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('only tells a listener about its own setting', () => {
    define(confetti);
    define(voice);
    const seen = vi.fn();
    onSetting('confetti', seen);
    setSetting('voice', 'loud');
    expect(seen).not.toHaveBeenCalled();
  });

  it('lists settings in the order they were defined, and forgets a removed one', () => {
    define(confetti);
    const removeVoice = define(voice);
    expect(listSettings().map((s) => s.id)).toEqual(['confetti', 'voice']);
    removeVoice();
    expect(listSettings().map((s) => s.id)).toEqual(['confetti']);
    expect(getSetting('voice')).toBeUndefined();
  });

  it('replaces a definition that uses the same id', () => {
    define(confetti);
    define({ ...confetti, label: 'Party' });
    expect(listSettings()).toHaveLength(1);
    expect(listSettings()[0].label).toBe('Party');
  });

  it('refuses a value the setting does not allow', () => {
    define(voice);
    define(confetti);
    setSetting('voice', 'whisper');
    setSetting('confetti', 'yes');
    setSetting('nothing', true);
    expect(getSetting('voice')).toBe('soft');
    expect(getSetting('confetti')).toBe(true);
    expect(getSetting('nothing')).toBeUndefined();
  });

  it('forgets the visitor choices on reset', () => {
    define(voice);
    setSetting('voice', 'loud');
    resetSettings();
    expect(getSetting('voice')).toBe('soft');
  });

  it('still works for this visit when storage is blocked', () => {
    define(voice);
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    setSetting('voice', 'loud');
    expect(getSetting('voice')).toBe('loud');
    blocked.mockRestore();
  });
});

describe('bad definitions', () => {
  const bad: [string, unknown][] = [
    ['no object', null],
    ['an id with capitals', { ...confetti, id: 'Confetti' }],
    ['an id that starts with a digit', { ...confetti, id: '1x' }],
    ['an id that is too long', { ...confetti, id: 'a'.repeat(33) }],
    ['an id from the prototype', { ...confetti, id: '__proto__' }],
    ['an empty label', { ...confetti, label: '' }],
    ['a long label', { ...confetti, label: 'x'.repeat(61) }],
    ['an unknown type', { ...confetti, type: 'slider' }],
    ['a toggle default that is not true or false', { ...confetti, default: 'on' }],
    ['a choice without choices', { ...voice, choices: [] }],
    ['too many choices', { ...voice, choices: Array.from({ length: 9 }, (_, i) => ({ value: `v${i}`, label: 'x' })) }],
    ['a repeated choice', { ...voice, choices: [voice.choices[0], voice.choices[0]] }],
    ['a default that is not a choice', { ...voice, default: 'whisper' }],
    ['a long choice value', { ...voice, choices: [{ value: 'v'.repeat(33), label: 'x' }], default: 'v'.repeat(33) }],
  ];

  it.each(bad)('rejects %s', (_name, definition) => {
    expect(() => defineSetting(definition as never)).toThrow(TypeError);
    expect(listSettings()).toHaveLength(0);
  });

  it('stops at a sensible number of settings', () => {
    for (let i = 0; i < MAX_EXTRAS; i++) define({ ...confetti, id: `s${i}` });
    expect(() => defineSetting({ ...confetti, id: 'one-more' })).toThrow(TypeError);
  });
});

describe('hostile stored values', () => {
  it('ignores anything the definition would not allow', () => {
    define(voice);
    define(confetti);
    localStorage.setItem(EXTRAS_KEY, JSON.stringify({ voice: { x: 1 }, confetti: 'true', other: 'x' }));
    expect(getSetting('voice')).toBe('soft');
    expect(getSetting('confetti')).toBe(true);
    expect(getSetting('other')).toBeUndefined();
  });

  it('survives text that is not JSON and text that is too large', () => {
    define(voice);
    localStorage.setItem(EXTRAS_KEY, '{nope');
    expect(getSetting('voice')).toBe('soft');
    localStorage.setItem(EXTRAS_KEY, JSON.stringify({ voice: 'loud', pad: 'x'.repeat(10_000) }));
    expect(getSetting('voice')).toBe('soft');
  });
});
