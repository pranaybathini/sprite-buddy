import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const port = 4999;

/** macOS 27 keeps other programs out of Firefox's own data folder, so Firefox gets an empty one or does not start. */
const firefoxData = path.join(os.tmpdir(), 'sprite-buddy-firefox');
fs.mkdirSync(firefoxData, { recursive: true });

/** Browser tests run against the built package, so run `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/serve.mjs .',
    env: { PORT: String(port) },
    url: `http://127.0.0.1:${port}/demo/`,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: { env: { ...process.env, MOZ_APP_DATA: firefoxData } as Record<string, string> },
      },
    },
    { name: 'webkit', use: devices['Desktop Safari'] },
    { name: 'mobile', use: devices['Pixel 7'], grep: /@mobile/ },
  ],
});
