// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { printable, safeId } from '../src/cli/files';
import { run } from '../src/cli/run';

const packageRoot = path.resolve(__dirname, '..');
const blip = path.join(packageRoot, 'assets/blip');
let tmp: string;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-buddy-run-'));
});
afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

async function cli(...args: string[]) {
  const out: string[] = [];
  const confirm = vi.fn(() => Promise.resolve(false));
  await run([...args, '--cwd', tmp], { log: (l) => out.push(l), confirm }, packageRoot);
  return { text: out.join('\n'), confirm };
}

describe('commands', () => {
  it('prints help and the version', async () => {
    expect((await cli()).text).toContain('sprite-buddy <command>');
    expect((await cli('add', '--help')).text).toContain('Options');
    expect((await cli('--version')).text).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('adds, lists, inspects and removes a pet', async () => {
    expect((await cli('list')).text).toContain('No pets');
    expect((await cli('add', blip, '--dry-run')).text).toContain('Would add Blip');
    expect((await cli('add', blip)).text).toContain('Added Blip');
    expect((await cli('list')).text).toBe('blip\tBlip');
    expect((await cli('inspect', blip)).text).toContain('1536x2288 webp, version 2');
    expect((await cli('remove', 'blip', '--dry-run')).text).toBe('Would remove blip');
    expect((await cli('remove', 'blip')).text).toBe('Removed blip');
  });

  it('honours a custom pets folder', async () => {
    await cli('add', blip, '--dir', 'static/buddies');
    expect(fs.existsSync(path.join(tmp, 'static/buddies/index.json'))).toBe(true);
  });

  it('asks before editing, unless --yes is given', async () => {
    fs.writeFileSync(path.join(tmp, 'index.html'), '<body>\n</body>\n');
    fs.mkdirSync(path.join(tmp, '.pkg/dist'), { recursive: true });
    fs.writeFileSync(path.join(tmp, '.pkg/dist/browser.js'), '//');
    fs.cpSync(blip, path.join(tmp, '.pkg/assets/blip'), { recursive: true });
    const confirm = vi.fn(() => Promise.resolve(false));
    const init = (...flags: string[]) =>
      run(['init', '--cwd', tmp, ...flags], { log: () => {}, confirm }, path.join(tmp, '.pkg'));
    await init();
    expect(confirm).toHaveBeenCalledOnce();
    await init('--yes');
    expect(confirm).toHaveBeenCalledOnce();
    expect(fs.readFileSync(path.join(tmp, 'index.html'), 'utf8')).toContain('<sprite-buddy');
  });

  it.each([
    [['add'], /Missing <pet-folder>/],
    [['remove'], /Missing <id>/],
    [['nonsense'], /Unknown command/],
    [['list', 'a', 'b'], /Unexpected argument/],
    [['add', '/does/not/exist'], /No pet.json/],
  ])('explains what is wrong with %j', async (args, message) => {
    await expect(cli(...args)).rejects.toThrow(message);
  });

  it('refuses a folder that does not exist', async () => {
    await expect(run(['list', '--cwd', path.join(tmp, 'nope')])).rejects.toThrow(/No such folder/);
  });
});

describe('untrusted text', () => {
  it('cannot send control codes to the terminal', async () => {
    const folder = path.join(tmp, 'evil');
    fs.cpSync(blip, folder, { recursive: true });
    const escape = '\u001b]0;owned\u0007\u001b[2J';
    fs.writeFileSync(path.join(folder, 'pet.json'), JSON.stringify({ id: 'evil', displayName: `Hi${escape}\u202e` }));
    const { text } = await cli('add', folder);
    for (const code of ['\u001b', '\u0007', '\u202e']) expect(text).not.toContain(code);
    expect((await cli('list')).text).not.toContain('\u001b');
    expect(printable('\u0000a\nb ')).toBe('a b');
  });

  it('avoids folder names Windows cannot create', () => {
    expect([safeId('CON'), safeId('lpt1'), safeId('console')]).toEqual(['pet-con', 'pet-lpt1', 'console']);
  });
});
