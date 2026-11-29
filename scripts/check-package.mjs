// Lints the package with publint and Are the Types Wrong.
// Inside `npm publish --dry-run` the flag would reach the `npm pack` they run and stop it writing its file.
import { execFileSync } from 'node:child_process';

const env = { ...process.env, npm_config_dry_run: 'false' };
for (const args of [['publint'], ['attw', '--pack', '.', '--profile', 'esm-only']]) {
  execFileSync('npx', ['--no', '--', ...args], { stdio: 'inherit', env, shell: process.platform === 'win32' });
}
