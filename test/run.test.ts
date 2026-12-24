// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SheetError } from '../src/core/analyze';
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

describe('chat command', () => {
  const write = (file: string, content: string) => {
    fs.mkdirSync(path.dirname(path.join(tmp, file)), { recursive: true });
    fs.writeFileSync(path.join(tmp, file), content);
  };

  it('writes the function into a plain site and says what to set up', async () => {
    write('index.html', '<body></body>');
    const { text } = await cli('chat');
    expect(text).toContain('created  api/chat.ts');
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toContain('export async function POST');
    for (const part of [
      'ANTHROPIC_API_KEY',
      'CHAT_ALLOWED_ORIGINS',
      'chat-url="/api/chat"',
      'connect-src',
      'rate limit',
    ])
      expect(text).toContain(part);
  });

  it('writes the function for the provider that was asked for, and says what to install and set', async () => {
    write('index.html', '<body></body>');
    const { text } = await cli('chat', '--provider', 'openai');
    const file = fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8');
    expect(file).toContain("from 'openai'");
    expect(file).not.toContain('@anthropic-ai/sdk');
    for (const part of ['npm install openai', 'OPENAI_API_KEY', 'CHAT_MODEL', 'CHAT_ALLOWED_ORIGINS'])
      expect(text).toContain(part);
    expect(text).not.toContain('ANTHROPIC_API_KEY');
  });

  it.each([
    ['anthropic', '@anthropic-ai/sdk'],
    ['google', '@google/genai'],
    ['ai-sdk', "from 'ai'"],
  ])('writes the %s version', async (provider, marker) => {
    write('index.html', '<body></body>');
    await cli('chat', '--provider', provider);
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toContain(marker);
  });

  it('prints the Gemini model suggestion and the free tier warning only for google', async () => {
    write('index.html', '<body></body>');
    const google = await cli('chat', '--provider', 'google');
    expect(google.text).toContain('gemini-3.5-flash-lite');
    expect(google.text).toMatch(/free tier/i);
    fs.rmSync(path.join(tmp, 'api'), { recursive: true });
    expect((await cli('chat', '--provider', 'openai')).text).not.toMatch(/free tier/i);
  });

  it('uses Anthropic when no provider is named, and names the other choices', async () => {
    write('index.html', '<body></body>');
    const { text } = await cli('chat');
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toContain('@anthropic-ai/sdk');
    expect(text).toContain('npm install @anthropic-ai/sdk');
    for (const other of ['openai', 'google', 'ai-sdk']) expect(text).toContain(other);
  });

  it('refuses a provider it does not know, writes nothing, and prints the name safely', async () => {
    write('index.html', '<body></body>');
    const failure = cli('chat', '--provider', 'gpt\u001b[2J\u202e');
    await expect(failure).rejects.toThrow(/Unknown provider/);
    await expect(failure).rejects.toThrow(/anthropic, openai, google, ai-sdk/);
    // eslint-disable-next-line no-control-regex
    await expect(failure).rejects.not.toThrow(/[\u001b\u202e]/);
    expect(fs.existsSync(path.join(tmp, 'api'))).toBe(false);
  });

  it('writes the route into a Next.js app', async () => {
    write('package.json', JSON.stringify({ dependencies: { next: '15.0.0' } }));
    write('app/layout.tsx', 'export default function L() { return null }');
    write('tsconfig.json', '{}');
    expect((await cli('chat')).text).toContain('created  app/api/chat/route.ts');
    expect(fs.existsSync(path.join(tmp, 'app/api/chat/route.ts'))).toBe(true);
  });

  it('says which Vercel setting lets a visitor who leaves stop the model, for the file it wrote', async () => {
    const setting = (file: string) => `{ "functions": { "${file}": { "supportsCancellation": true } } }`;
    write('index.html', '<body></body>');
    expect((await cli('chat')).text).toContain(setting('api/chat.ts'));
    write('package.json', JSON.stringify({ dependencies: { next: '15.0.0' } }));
    write('src/app/layout.tsx', 'export default function L() { return null }');
    write('tsconfig.json', '{}');
    expect((await cli('chat')).text).toContain(setting('src/app/api/chat/route.ts'));
  });

  it('writes JavaScript into a Next.js app without TypeScript, which could not build otherwise', async () => {
    write('package.json', JSON.stringify({ dependencies: { next: '15.0.0' } }));
    write('app/layout.jsx', 'export default function L() { return null }');
    const { text } = await cli('chat');
    expect(text).toContain('created  app/api/chat/route.js');
    expect(text).toContain('"app/api/chat/route.js": { "supportsCancellation": true }');
    expect(fs.readFileSync(path.join(tmp, 'app/api/chat/route.js'), 'utf8')).not.toContain('Promise<Response>');
    write('tsconfig.json', '{}');
    // the route that is there counts, whatever the project uses now
    expect((await cli('chat')).text).toContain('kept     app/api/chat/route.js');
    expect(fs.existsSync(path.join(tmp, 'app/api/chat/route.ts'))).toBe(false);
  });

  it('never replaces a file that is already there, and says how to', async () => {
    write('index.html', '<body></body>');
    write('api/chat.ts', 'mine');
    const { text } = await cli('chat', '--provider', 'openai');
    expect(text).toContain('kept     api/chat.ts');
    expect(text).toContain('--force');
    // the steps for a provider the file does not use would only mislead
    expect(text).not.toContain('npm install');
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toBe('mine');
  });

  it('writes the file again for another provider with --force', async () => {
    write('index.html', '<body></body>');
    await cli('chat');
    expect((await cli('chat', '--provider', 'openai', '--force', '--dry-run')).text).toContain(
      'Would replace  api/chat.ts',
    );
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toContain('@anthropic-ai/sdk');
    const { text } = await cli('chat', '--provider', 'openai', '--force');
    expect(text).toContain('replaced  api/chat.ts');
    expect(text).toContain('npm install openai');
    expect(fs.readFileSync(path.join(tmp, 'api/chat.ts'), 'utf8')).toContain("from 'openai'");
  });

  it.each([
    ['api', 'index.html', '<body></body>', 'api/chat.ts'],
    ['app/api', 'package.json', '{"dependencies":{"next":"15.0.0"}}', 'app/api/chat/route.ts'],
  ])('says in one line that %s is a file, also on a dry run', async (blocker, marker, content, target) => {
    write(marker, content);
    write('tsconfig.json', '{}');
    write(blocker, 'mine');
    const message = `Cannot create ${target}: ${blocker} is a file, not a folder.`;
    await expect(cli('chat')).rejects.toThrow(new SheetError(message));
    await expect(cli('chat', '--dry-run')).rejects.toThrow(new SheetError(message));
    expect(fs.readFileSync(path.join(tmp, blocker), 'utf8')).toBe('mine');
  });

  it('writes nothing on a dry run', async () => {
    write('index.html', '<body></body>');
    expect((await cli('chat', '--dry-run')).text).toContain('Would create  api/chat.ts');
    expect(fs.existsSync(path.join(tmp, 'api'))).toBe(false);
  });

  it('explains the contract for a framework it has no template for', async () => {
    write('package.json', JSON.stringify({ dependencies: { astro: '5.0.0' } }));
    const { text } = await cli('chat');
    expect(text).toContain('POST');
    expect(text).toContain('chat-url');
    expect(fs.existsSync(path.join(tmp, 'api'))).toBe(false);
  });

  it('refuses to write through an api folder that leads out of the project', async (ctx) => {
    write('index.html', '<body></body>');
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-buddy-out-'));
    try {
      fs.symlinkSync(outside, path.join(tmp, 'api'), process.platform === 'win32' ? 'junction' : undefined);
    } catch {
      ctx.skip();
    }
    await expect(cli('chat')).rejects.toThrow(/Refusing to write through a link/);
    expect(fs.readdirSync(outside)).toEqual([]);
    fs.rmSync(outside, { recursive: true, force: true });
  });
});
