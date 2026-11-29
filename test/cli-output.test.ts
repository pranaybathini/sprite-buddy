import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { safeId, stripControls } from '../src/cli/files';
import { describeError } from '../src/cli/report';
import { run } from '../src/cli/run';
import { SheetError } from '../src/core/analyze';

// Control, direction and invisible characters that must never reach a terminal.
/* eslint-disable no-control-regex */
const UNSAFE =
  /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/u;
/* eslint-enable no-control-regex */

describe('errors', () => {
  it('strips control and direction characters from a SheetError', () => {
    const text = describeError(
      new SheetError('File not found: \u001b]0;owned\u0007\u001b[2J \u009b2J\u007f\u202e\u061c'),
    );
    expect(text).not.toMatch(UNSAFE);
    expect(text).toContain('File not found:');
  });

  it('strips them from an unexpected error and keeps its stack lines', () => {
    const text = describeError(new Error('EACCES \u001b[2J'));
    expect(text).not.toMatch(UNSAFE);
    expect(text.split('\n').length).toBeGreaterThan(1);
  });

  it('leaves a bad-argument message alone', () => {
    const err = Object.assign(new Error('Unknown option\n  try --help'), { code: 'ERR_PARSE_ARGS_UNKNOWN_OPTION' });
    expect(describeError(err)).toBe('Unknown option\n  try --help');
  });

  it('does not let a line feed in a name forge a line of an error', () => {
    const text = describeError(new Error('EACCES: /x\nFAKE: pretend this is output'));
    const [head, ...frames] = text.split('\n');
    expect(head).toContain('EACCES: /x FAKE: pretend');
    expect(frames.every((line) => /^\s+at /.test(line))).toBe(true);
  });
});

describe('stripControls', () => {
  it('keeps line feeds and tabs but drops carriage returns', () => {
    expect(stripControls('a\nb\rc\td')).toBe('a\nbc\td');
  });

  it('drops zero-width, soft hyphen and tag characters', () => {
    expect(stripControls('a\u200bb\u00adc\ufeffd\u{e0041}e')).toBe('abcde');
  });
});

describe('safeId', () => {
  it('turns a very long run of dashes into an id quickly', () => {
    const start = performance.now();
    expect(safeId(`-${'-'.repeat(2_000_000)}x`)).toBe('pet');
    expect(safeId(`a${'-'.repeat(2_000_000)}`)).toBe('a');
    expect(performance.now() - start).toBeLessThan(500);
  });
});

describe('init output', () => {
  /** Runs `init --dry-run` in an Astro project whose only layout has the given file name. */
  async function initWithLayout(name: string) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-init-'));
    fs.mkdirSync(path.join(root, 'src/layouts'), { recursive: true });
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ dependencies: { astro: '*' } }));
    fs.writeFileSync(path.join(root, 'src/layouts', name), '---\n---\n<body></body>');
    const lines: string[] = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((line: string) => void lines.push(line));
    try {
      await run(['init', '--cwd', root, '--dry-run'], undefined, path.resolve('.'));
    } finally {
      spy.mockRestore();
      fs.rmSync(root, { recursive: true, force: true });
    }
    return lines.join('\n');
  }

  // Windows refuses file names with control characters, so there is nothing to print there
  const names = it.skipIf(process.platform === 'win32');

  names('prints a layout name without terminal commands', async () => {
    const output = await initWithLayout('L\u001b]0;PWNED\u0007.astro');
    expect(output).toContain('PWNED');
    expect(output).not.toMatch(UNSAFE);
  });

  names('does not let a line feed in a layout name forge a line of output', async () => {
    const output = await initWithLayout('L\n  updated  Real.astro');
    expect(output.split('\n').some((line) => line.startsWith('  updated'))).toBe(false);
  });

  // a name every system allows, so this one also runs on Windows
  it('prints a layout name without direction overrides', async () => {
    const output = await initWithLayout('Lgnp\u202e.astro');
    expect(output).toContain('Lgnp');
    expect(output).not.toMatch(UNSAFE);
  });
});
