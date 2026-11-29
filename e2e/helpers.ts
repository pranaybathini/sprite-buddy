import { expect, test as base, type Page } from '@playwright/test';

/** Every test fails if the page logs an error or a warning. */
export const test = base.extend<{ consoleProblems: string[] }>({
  consoleProblems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
      page.on('pageerror', (e) => problems.push(e.message));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const buddy = (page: Page) => page.locator('sprite-buddy');
export const lab = (page: Page) => page.locator('buddy-lab');
export const pet = (page: Page) => buddy(page).locator('.pet');

export async function open(page: Page, path = '/e2e/fixtures/page.html') {
  await page.goto(path);
  await expect(pet(page)).toBeVisible();
}

export const box = async (page: Page) => (await pet(page).boundingBox())!;

export async function openMenu(page: Page) {
  await pet(page).hover();
  await buddy(page).locator('[data-key="settings"]').click();
  await expect(buddy(page).getByRole('dialog')).toBeVisible();
}

/** Counts running animations on the companion sprite. */
export const animations = (page: Page) =>
  buddy(page)
    .locator('[part="sprite"]')
    .evaluate((el) => el.getAnimations().length);
