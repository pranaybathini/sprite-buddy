// Runs the built package the way a user would, on every supported Node version.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'sprite-buddy-smoke-'));
const cli = (...args) =>
  execFileSync(process.execPath, [path.join(root, 'dist/cli.js'), ...args, '--cwd', site], {
    encoding: 'utf8',
    stdio: 'pipe',
  });

try {
  fs.writeFileSync(path.join(site, 'index.html'), '<!doctype html>\n<body>\n</body>\n');
  cli('init', '--yes');
  assert.match(fs.readFileSync(path.join(site, 'index.html'), 'utf8'), /<sprite-buddy/);
  assert.match(cli('list'), /blip\tBlip/);
  cli('remove', 'blip');
  assert.match(cli('add', path.join(root, 'assets/blip')), /Added Blip/);
  assert.throws(
    () => cli('nonsense'),
    (e) => e.status === 1 && /Unknown command/.test(e.stderr) && !/\n\s+at /.test(e.stderr),
  );
  // importing on a server must not touch browser globals
  for (const entry of ['sprite-buddy', 'sprite-buddy/element', 'sprite-buddy/react']) await import(entry);
  console.log(`Smoke test passed on Node ${process.versions.node}.`);
} finally {
  fs.rmSync(site, { recursive: true, force: true });
}
