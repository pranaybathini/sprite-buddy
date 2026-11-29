import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
    setupFiles: ['test/setup.ts'],
    environmentOptions: { jsdom: { url: 'http://localhost:3000/' } },
    coverage: {
      thresholds: { statements: 90, branches: 80, functions: 85, lines: 90 },
      include: ['src/**'],
      // entry files only re-export or register; they are exercised by the browser tests
      exclude: [
        'src/index.ts',
        'src/cli/index.ts',
        'src/browser.ts',
        'src/browser-defaults.ts',
        '**/*-styles.ts',
        'src/elements/theme.ts',
      ],
      reporter: ['text', 'html'],
    },
  },
  resolve: { alias: { 'sprite-buddy/element': new URL('./src/element.ts', import.meta.url).pathname } },
});
