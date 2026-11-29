// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SheetError } from '../src/core/analyze';
import { fileInFolder, safeId } from '../src/cli/files';
import { imageInfo } from '../src/core/image';
import { addImport, runInit } from '../src/cli/init';
import type { PetManifest } from '../src/core/types';
import { addPet, readList, removePet } from '../src/cli/pets';
import { detectProject } from '../src/cli/project';

const packageRoot = path.resolve(__dirname, '..');
const blip = path.join(packageRoot, 'assets/blip');
let tmp: string;
const write = (file: string, content: string | Buffer) => {
  const target = path.join(tmp, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};
const read = (file: string) => fs.readFileSync(path.join(tmp, file), 'utf8');
const opts = () => ({ root: tmp, petsDir: path.join(tmp, 'public/pets') });

/**
 * Makes a symlink, or skips the test where Windows withholds the right to make one.
 * A folder gets a junction there, which needs no rights and is treated as a link by Node.
 */
function linkOrSkip(skip: (note: string) => never, target: string, link: string, folder = false) {
  try {
    fs.symlinkSync(target, link, folder && process.platform === 'win32' ? 'junction' : undefined);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EPERM') skip('this account may not create symlinks');
    throw error;
  }
}

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-buddy-'));
});
afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('image headers', () => {
  const make = () =>
    sharp({ create: { width: 1536, height: 2288, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  it.each([
    ['png', () => make().png().toBuffer()],
    ['lossy webp', () => make().webp().toBuffer()],
    ['lossless webp', () => make().webp({ lossless: true }).toBuffer()],
    ['opaque lossy webp', () => make().removeAlpha().webp().toBuffer()],
  ])('reads %s', async (_, build) => {
    expect(imageInfo(await build())).toMatchObject({ width: 1536, height: 2288 });
  });
  it('rejects other files', () => {
    expect(() => imageInfo(Buffer.from('<svg/>'.repeat(20)))).toThrow(/not a PNG or WebP/);
  });
});

describe('untrusted pet folders', () => {
  it('cannot read outside the folder', (context) => {
    write('secret.txt', 'x');
    write('pet/ok.txt', 'x');
    linkOrSkip((note) => context.skip(note), path.join(tmp, 'secret.txt'), path.join(tmp, 'pet/link.webp'));
    const folder = path.join(tmp, 'pet');
    for (const bad of ['../secret.txt', path.join(tmp, 'secret.txt'), 'link.webp'])
      expect(() => fileInFolder(folder, bad)).toThrow(/outside/);
  });

  it('refuses Windows-style paths that leave the folder', () => {
    write('pet/ok.txt', 'x');
    const folder = path.join(tmp, 'pet');
    // on Windows these point elsewhere; on other systems they are odd names that do not exist
    for (const bad of ['..\\secret.txt', 'C:\\Windows\\win.ini', '\\\\server\\share\\sheet.webp', 'D:sheet.webp'])
      expect(() => fileInFolder(folder, bad), bad).toThrow(SheetError);
  });

  it('cannot write outside the pets folder', async () => {
    expect(safeId('../../etc')).toBe('etc');
    expect(safeId('..', undefined)).toBe('pet');
    write('evil/spritesheet.webp', fs.readFileSync(path.join(blip, 'spritesheet.webp')));
    write('evil/pet.json', JSON.stringify({ id: '../../../escape', displayName: 'E' }));
    const added = await addPet(path.join(tmp, 'evil'), { ...opts(), sharp: null });
    expect(added.dir).toBe(path.join(tmp, 'public/pets/escape'));
  });

  it('will not write through a symlink that leaves the project', async (context) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'outside-'));
    fs.mkdirSync(path.join(tmp, 'public'));
    linkOrSkip((note) => context.skip(note), outside, path.join(tmp, 'public/pets'), true);
    await expect(addPet(blip, { ...opts(), sharp: null })).rejects.toThrow(/link/);
    expect(fs.readdirSync(outside)).toEqual([]);
    fs.rmSync(outside, { recursive: true });
  });
});

describe('add and remove', () => {
  it('adds with frame counts when sharp is there, lists it, and removes it', async () => {
    const added = await addPet(blip, { ...opts(), sharp });
    expect(JSON.parse(read('public/pets/blip/pet.json'))).toMatchObject({
      spriteVersionNumber: 2,
      frameCounts: [6, 8, 8, 4, 5, 8, 6, 6, 6],
    });
    expect(readList(opts().petsDir)).toEqual([{ id: 'blip', name: 'Blip', path: 'blip/', lines: 'blip/lines.json' }]);
    expect(added.optimised).toBe(true);
    await expect(addPet(blip, { ...opts(), sharp: null })).rejects.toThrow(/--force/);
    write('public/pets/blip/notes.txt', 'mine');
    removePet('blip', opts());
    expect(fs.readdirSync(path.join(tmp, 'public/pets/blip'))).toEqual(['notes.txt']);
    expect(readList(opts().petsDir)).toEqual([]);
  });

  it("copies a pet's lines, cleaned, lists them, and removes them with the pet", async () => {
    write('mine/spritesheet.webp', fs.readFileSync(path.join(blip, 'spritesheet.webp')));
    write('mine/pet.json', JSON.stringify({ id: 'mine', displayName: 'Mine' }));
    write('mine/lines.json', JSON.stringify({ '/': ['hi', 5, ''], __proto__: ['x'], '*': [] }));
    await addPet(path.join(tmp, 'mine'), { ...opts(), sharp: null });
    expect(JSON.parse(read('public/pets/mine/lines.json'))).toEqual({ '/': ['hi'] });
    expect(readList(opts().petsDir)).toEqual([{ id: 'mine', name: 'Mine', path: 'mine/', lines: 'mine/lines.json' }]);
    removePet('mine', opts());
    expect(fs.existsSync(path.join(tmp, 'public/pets/mine'))).toBe(false);
  });

  it.each(['blip', 'ember'])('bundles the %s sample pet with full animations and its own lines', async (id) => {
    const folder = path.join(packageRoot, 'assets', id);
    const added = await addPet(folder, { ...opts(), sharp });
    expect(added.rows).toBeDefined();
    expect((JSON.parse(read(`public/pets/${id}/pet.json`)) as PetManifest).frameCounts).toEqual([
      6, 8, 8, 4, 5, 8, 6, 6, 6,
    ]);
    const lines = JSON.parse(read(`public/pets/${id}/lines.json`)) as Record<string, string[]>;
    expect(Object.keys(lines)).toEqual(expect.arrayContaining(['/', '*', 'idle']));
    expect(readList(opts().petsDir)[0]).toMatchObject({ id, lines: `${id}/lines.json` });
  });

  it('will not remove what it does not list', () => {
    expect(() => removePet('..', opts())).toThrow(/No pet/);
  });

  it('keeps declared frame counts when sharp is missing', async () => {
    await addPet(blip, { ...opts(), sharp: null });
    expect((JSON.parse(read('public/pets/blip/pet.json')) as PetManifest).frameCounts).toHaveLength(9);
  });

  it('writes nothing on a dry run', async () => {
    await addPet(blip, { ...opts(), sharp: null, dryRun: true });
    expect(fs.existsSync(path.join(tmp, 'public'))).toBe(false);
  });
});

describe('adding an import', () => {
  const line = "import Buddy from './_buddy/Buddy';";
  it('follows the last whole import, with or without semicolons', () => {
    const source =
      "import a from 'a'\nimport {\n  b,\n} from 'b'\nimport './c.css'\n\nexport default function L() {\n  const x = 1;\n}\n";
    expect(addImport(source, line)).toContain(`import './c.css'\n${line}\n\nexport default`);
  });
  it('stays below comments and directives when there are no imports', () => {
    expect(addImport("// layout\n'use client';\nexport default 1;\n", line)).toBe(
      `// layout\n'use client';\n${line}\n\nexport default 1;\n`,
    );
    expect(addImport('export default 1;\n', line).startsWith(line)).toBe(true);
  });
});

describe('init', () => {
  const init = async (yes = true) => {
    const log: string[] = [];
    // the browser bundle only exists after a build, so tests stand in their own
    write('.package/dist/browser.js', '// bundle');
    fs.cpSync(blip, path.join(tmp, '.package/assets/blip'), { recursive: true });
    await runInit(detectProject(tmp), {
      packageRoot: path.join(tmp, '.package'),
      confirm: async () => yes,
      log: (l) => log.push(l),
    });
    return log.join('\n');
  };
  const html = '<!doctype html>\n<html>\n  <body>\n    <h1>Hi</h1>\n  </body>\n</html>\n';

  it('sets up a plain site and is safe to run twice', async () => {
    write('index.html', html);
    await init();
    const first = read('index.html');
    expect(first).toContain('    <h1>Hi</h1>\n    <sprite-buddy pets="pets/index.json"');
    expect(read('buddy-lab.html')).toContain('<buddy-lab');
    expect(read('sprite-buddy/sprite-buddy.js')).toBe('// bundle');
    expect(read('pets/index.json')).toContain('blip');
    write('buddy-lab.html', 'edited by the owner');
    await init();
    expect(read('index.html')).toBe(first);
    expect(read('buddy-lab.html')).toBe('edited by the owner');
  });

  it('does not replace a pet folder it did not write', async () => {
    write('index.html', html);
    write('pets/blip/pet.json', 'edited by the owner');
    await expect(init()).rejects.toThrow(/already exists/);
    expect(read('pets/blip/pet.json')).toBe('edited by the owner');
  });

  it('keeps Windows line endings', async () => {
    write('index.html', html.replace(/\n/g, '\r\n'));
    await init();
    expect(read('index.html')).toContain('<sprite-buddy');
    expect(read('index.html')).not.toMatch(/[^\r]\n/);
  });

  it('leaves existing files alone without consent', async () => {
    write('index.html', html);
    const log = await init(false);
    expect(read('index.html')).toBe(html);
    expect(log).toContain('skipped');
  });

  it('sets up the Next.js app router', async () => {
    write('package.json', JSON.stringify({ dependencies: { next: '16' } }));
    write('tsconfig.json', '{}');
    write(
      'src/app/layout.tsx',
      "import type { ReactNode } from 'react';\nimport './globals.css';\n\nexport default function L({ children }: { children: ReactNode }) {\n  return (\n    <html>\n      <body>{children}</body>\n    </html>\n  );\n}\n",
    );
    const log = await init();
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain("import './globals.css';\nimport Buddy from './_buddy/Buddy';");
    expect(layout).toContain('<Buddy />\n');
    expect(layout.indexOf('<Buddy />')).toBeLessThan(layout.indexOf('</body>'));
    expect(read('src/app/_buddy/Buddy.tsx')).toContain("'use client'");
    expect(read('src/app/buddy-lab/page.tsx')).toContain('BuddyLab');
    expect(log).toContain('npm install sprite-buddy');
  });

  it('sets up the Next.js pages router without editing _app', async () => {
    write('package.json', JSON.stringify({ dependencies: { next: '16', 'sprite-buddy': '1' } }));
    write('pages/index.js', '');
    const log = await init();
    expect(read('components/Buddy.jsx')).toContain('SpriteBuddy');
    expect(read('pages/buddy-lab.jsx')).toContain('BuddyLab');
    expect(log).toContain('_app');
  });

  it('sets up Astro and Vite', async () => {
    write('package.json', JSON.stringify({ dependencies: { astro: '5' } }));
    write('src/layouts/Base.astro', '---\nconst a = 1;\n---\n<html><body>\n<slot />\n</body></html>\n');
    await init();
    expect(read('src/layouts/Base.astro')).toContain('<Buddy />');
    expect(read('src/pages/buddy-lab.astro')).toContain('<buddy-lab');
    fs.rmSync(path.join(tmp, 'src'), { recursive: true });
    write('package.json', JSON.stringify({ devDependencies: { vite: '7' } }));
    write('index.html', html);
    await init();
    expect(read('index.html')).toContain("import 'sprite-buddy/element';");
    expect(read('public/buddy-lab.html')).toContain('<buddy-lab');
  });

  it('only gives instructions for a project it does not know', async () => {
    write('package.json', JSON.stringify({ devDependencies: { '@sveltejs/kit': '2' } }));
    const log = await init();
    expect(log).toContain('<sprite-buddy');
    expect(fs.existsSync(path.join(tmp, 'static/pets/index.json'))).toBe(true);
  });
});
