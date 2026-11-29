// @vitest-environment node
/** Files that name the version have to move along with package.json, or a release ships stale pointers. */
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file: string) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const { version } = JSON.parse(read('package.json')) as { version: string };

describe('release files', () => {
  it('points the README script tag at the current version', () => {
    expect(read('README.md')).toContain(`https://unpkg.com/sprite-buddy@${version}/dist/browser.js`);
  });

  it('has a changelog entry for the current version', () => {
    const headings = read('CHANGELOG.md')
      .split('\n')
      .filter((line) => line.startsWith('## '));
    expect(headings.some((line) => line.startsWith(`## ${version} (`))).toBe(true);
  });
});
