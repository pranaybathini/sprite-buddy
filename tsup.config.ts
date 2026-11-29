import { defineConfig } from 'tsup';

const shared = { format: 'esm' as const, target: 'es2022' };

export default defineConfig([
  // the library: entries share chunks, so the elements are only defined once
  { ...shared, entry: { index: 'src/index.ts', element: 'src/element.ts' }, dts: true, splitting: true },
  // React stays a separate file that keeps its directive and imports the elements from the package
  {
    ...shared,
    entry: { react: 'src/react/index.tsx' },
    dts: true,
    splitting: false,
    external: ['react', 'sprite-buddy/element'],
    banner: { js: "'use client';" },
  },
  // one self-contained file for a script tag
  { ...shared, entry: { browser: 'src/browser.ts' }, dts: true, splitting: false, minify: true, platform: 'browser' },
  {
    ...shared,
    entry: { cli: 'src/cli/index.ts' },
    platform: 'node',
    target: 'node20',
    external: ['sharp'],
    banner: { js: '#!/usr/bin/env node' },
  },
]);
