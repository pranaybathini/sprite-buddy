// Runs the package the way a user gets it: packed, installed into an empty project, then used.
// Needs `npm run build` first. Runs on every supported Node version.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-buddy-smoke-'));
const consumer = path.join(work, 'consumer');
const site = path.join(work, 'site');

// npm_execpath is set when this runs through `npm run`; a bare `npm` needs a shell on Windows.
// Inside `npm publish --dry-run` the flag would reach these calls and stop `npm pack` writing its file.
const env = { ...process.env, npm_config_dry_run: 'false' };
const npm = (...args) =>
  process.env.npm_execpath
    ? execFileSync(process.execPath, [process.env.npm_execpath, ...args], { encoding: 'utf8', stdio: 'pipe', env })
    : execFileSync('npm', args, { encoding: 'utf8', stdio: 'pipe', env, shell: process.platform === 'win32' });

try {
  fs.mkdirSync(consumer);
  fs.mkdirSync(site);
  fs.writeFileSync(path.join(consumer, 'package.json'), '{"private":true,"type":"module"}');
  // the last line npm prints is the tarball name; its --json shape differs between npm versions
  const filename = npm('pack', '--pack-destination', work, root).trim().split('\n').pop();
  // react is an optional peer: a site that uses sprite-buddy/react installs it itself, here from the dev copy
  const react = path.join(root, 'node_modules/react');
  npm('install', path.join(work, filename), react, '--prefix', consumer, '--no-audit', '--no-fund', '--ignore-scripts');

  const installed = path.join(consumer, 'node_modules/sprite-buddy');
  const cli = (...args) =>
    execFileSync(process.execPath, [path.join(installed, 'dist/cli.js'), ...args, '--cwd', site], {
      encoding: 'utf8',
      stdio: 'pipe',
    });

  fs.writeFileSync(path.join(site, 'index.html'), '<!doctype html>\n<body>\n</body>\n');
  cli('init', '--yes');
  assert.match(fs.readFileSync(path.join(site, 'index.html'), 'utf8'), /<sprite-buddy/);
  assert.match(cli('list'), /blip\tBlip/);
  cli('remove', 'blip');
  assert.match(cli('add', path.join(installed, 'assets/blip')), /Added Blip/);
  assert.throws(
    () => cli('nonsense'),
    (e) => e.status === 1 && /Unknown command/.test(e.stderr) && !/\n\s+at /.test(e.stderr),
  );

  // importing on a server must not touch browser globals; resolved from the installed copy
  const imports = ['sprite-buddy', 'sprite-buddy/element', 'sprite-buddy/react'];
  execFileSync(
    process.execPath,
    ['--input-type=module', '-e', `for (const entry of ${JSON.stringify(imports)}) await import(entry);`],
    { cwd: consumer, stdio: 'pipe' },
  );
  console.log(`Smoke test passed on Node ${process.versions.node}.`);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
