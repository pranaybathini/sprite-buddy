import fs from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { box, buddy, expect, lab, open, openMenu, test } from './helpers';

const sheet = {
  name: 'cat-spritesheet.webp',
  mimeType: 'image/webp',
  buffer: fs.readFileSync('assets/blip/spritesheet.webp'),
};

test('adds, renames and removes a visitor pet, kept across reloads', async ({ page }) => {
  await open(page);
  await lab(page).locator('input[type="file"]').setInputFiles(sheet);
  await expect(lab(page).getByLabel('Name', { exact: true })).toHaveValue('cat');
  await lab(page).getByRole('button', { name: 'Add pet' }).click();
  await expect(lab(page).getByRole('status')).toHaveText('cat is now your buddy.');
  await expect(buddy(page).locator('.pet')).toHaveAttribute('aria-label', /^cat/);

  await lab(page).getByRole('button', { name: 'Rename cat' }).click();
  await page.keyboard.type('Tom');
  await page.keyboard.press('Enter');
  await expect(lab(page).locator('.tile .name')).toHaveText(['Blip', 'Tom']);

  await page.reload();
  await expect(lab(page).locator('.tile .name')).toHaveText(['Blip', 'Tom']);
  await lab(page).getByRole('button', { name: 'Remove Tom' }).click();
  await lab(page).getByRole('button', { name: 'Remove Tom' }).click();
  await expect(lab(page).locator('.tile .name')).toHaveText(['Blip']);
});

test('explains why a wrong image is refused', async ({ page }) => {
  await open(page);
  const tiny = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  await lab(page)
    .locator('input[type="file"]')
    .setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: Buffer.from(tiny, 'base64') });
  await lab(page).getByRole('button', { name: 'Add pet' }).click();
  await expect(lab(page).getByRole('status')).toContainText('this one is 1 by 1');
});

test('previews animations and applies settings to the buddy @mobile', async ({ page }) => {
  await open(page);
  const wave = lab(page).getByRole('button', { name: 'Wave' });
  await wave.click();
  await expect(wave).toHaveAttribute('aria-pressed', 'true');
  await lab(page).getByRole('button', { name: 'Small' }).click();
  await expect.poll(async () => (await box(page)).width).toBe(80);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('shares changes between tabs', async ({ page, context }) => {
  await open(page);
  const other = await context.newPage();
  await open(other);
  await lab(other).getByRole('button', { name: 'Large' }).click();
  await expect.poll(async () => (await box(page)).width).toBe(136);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`has no detectable accessibility violations in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await open(page);
    // give the fixture page itself readable colours in both schemes
    await page.evaluate((dark) => {
      if (!dark) return;
      Object.assign(document.body.style, { background: '#111', color: '#eee' });
      for (const link of document.querySelectorAll('a')) link.style.color = 'inherit';
    }, scheme === 'dark');
    await expect(lab(page).locator('.tile')).toHaveCount(1);
    const idle = await new AxeBuilder({ page }).analyze();
    expect(idle.violations).toEqual([]);
    await openMenu(page);
    const menu = await new AxeBuilder({ page }).analyze();
    expect(menu.violations).toEqual([]);
  });
}
