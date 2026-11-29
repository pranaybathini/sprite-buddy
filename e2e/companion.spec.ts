import { animations, box, buddy, expect, open, openMenu, pet, test } from './helpers';

test('loads, animates and sits in the bottom right corner @mobile', async ({ page }) => {
  await open(page);
  await expect.poll(() => animations(page)).toBe(1);
  const { x, y, width, height } = await box(page);
  const view = page.viewportSize()!;
  expect(view.width - (x + width)).toBeLessThan(40);
  // the dock sits under the pet
  expect(view.height - (y + height)).toBeLessThan(80);
});

test('stays where it is dragged, also after a reload', async ({ page }) => {
  await open(page);
  const start = await box(page);
  await page.mouse.move(start.x + 30, start.y + 30);
  await page.mouse.down();
  await page.mouse.move(start.x - 270, start.y - 170, { steps: 8 });
  await page.mouse.up();
  const moved = await box(page);
  expect(moved.x).toBeCloseTo(start.x - 300, -1);
  await page.reload();
  await expect.poll(async () => (await box(page)).x).toBeCloseTo(moved.x, -1);
});

test('cannot be dragged off the screen and returns when the window shrinks', async ({ page }) => {
  await open(page);
  const start = await box(page);
  await page.mouse.move(start.x + 30, start.y + 30);
  await page.mouse.down();
  await page.mouse.move(-500, -500, { steps: 5 });
  await page.mouse.up();
  const corner = await box(page);
  expect(corner.x).toBeGreaterThanOrEqual(0);
  expect(corner.y).toBeGreaterThanOrEqual(0);
  await page.setViewportSize({ width: 400, height: 400 });
  await expect.poll(async () => (await box(page)).y).toBeGreaterThanOrEqual(0);
});

test('moves with the keyboard and Home returns it', async ({ page }) => {
  await open(page);
  const start = await box(page);
  await pet(page).focus();
  await page.keyboard.press('Shift+ArrowLeft');
  await expect.poll(async () => (await box(page)).x).toBeCloseTo(start.x - 64, 0);
  await page.keyboard.press('Home');
  await expect.poll(async () => (await box(page)).x).toBeCloseTo(start.x, 0);
});

test('hides, stays hidden after a reload and comes back @mobile', async ({ page }) => {
  await open(page);
  await openMenu(page);
  await buddy(page).getByRole('button', { name: 'Hide' }).click();
  await page.reload();
  // wait until the buddy has loaded in its hidden state, or the count below would pass before it exists
  const show = buddy(page).getByRole('button', { name: 'Show Blip' });
  await expect(show).toBeVisible();
  await expect(pet(page)).toHaveCount(0);
  await show.click();
  await expect(pet(page)).toBeVisible();
});

test('menu fits on screen, changes size and closes with Escape @mobile', async ({ page }) => {
  await open(page);
  await openMenu(page);
  await buddy(page).getByRole('button', { name: 'Large' }).click();
  await expect.poll(async () => (await box(page)).width).toBe(136);
  const panel = (await buddy(page).getByRole('dialog').boundingBox())!;
  const view = page.viewportSize()!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.y).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(view.width);
  expect(panel.y + panel.height).toBeLessThanOrEqual(view.height);
  await page.keyboard.press('Escape');
  await expect(buddy(page).getByRole('dialog')).toHaveCount(0);
  await expect(buddy(page).locator('[data-key="settings"]')).toBeFocused();
});

test('closes the menu on an outside click', async ({ page }) => {
  await open(page);
  await openMenu(page);
  await page.getByRole('heading', { name: 'Test page' }).click();
  await expect(buddy(page).getByRole('dialog')).toHaveCount(0);
});

test('speaks a line, which can be dismissed', async ({ page }) => {
  await open(page);
  const bubble = buddy(page).getByRole('status');
  await expect(bubble).toBeVisible({ timeout: 8000 });
  await buddy(page).getByRole('button', { name: 'Dismiss message' }).click();
  await expect(bubble).toHaveCount(0);
});

test('draws a comic outline around a line, in a new style each time', async ({ page }) => {
  await open(page);
  const seen = new Set<string>();
  // styles are random, so draw until three different ones have appeared instead of betting on six draws
  for (let i = 0; i < 40 && seen.size < 3; i++) {
    await buddy(page).evaluate((el: HTMLElement & { say(text: string): void }, n) => el.say(`Line number ${n}`), i);
    const shape = buddy(page).locator('.bubble .frame > svg g[filter] > :first-child');
    await expect(shape).toBeVisible();
    const box = await buddy(page).locator('.bubble .frame').boundingBox();
    const outline = await buddy(page).locator('.bubble .frame > svg').boundingBox();
    expect(outline!.width).toBeGreaterThan(100);
    expect(Math.abs(outline!.height - box!.height)).toBeLessThan(2);
    seen.add(
      `${await shape.evaluate((el) => el.tagName)}${await buddy(page).locator('.bubble').getAttribute('class')}`,
    );
  }
  expect(seen.size).toBeGreaterThan(2);
});

test('wanders when asked to', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sprite-buddy:settings', '{"talk":false}'));
  await page.clock.install();
  await page.goto('/e2e/fixtures/page.html');
  await page.clock.runFor(1000);
  await expect(pet(page)).toBeVisible();
  const start = (await box(page)).x;
  await buddy(page).evaluate((el) => el.setAttribute('wander', ''));
  await expect
    .poll(
      async () => {
        await page.clock.runFor(4000);
        return Math.abs((await box(page)).x - start);
      },
      { timeout: 20000 },
    )
    .toBeGreaterThan(20);
});

test('holds still for visitors who prefer reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  expect(await animations(page)).toBe(0);
  await openMenu(page);
  await expect(buddy(page).getByRole('switch', { name: 'Wander around' })).toHaveCount(0);
});

test('emits an event when clicked', async ({ page }) => {
  await open(page);
  const clicked = buddy(page).evaluate(
    (el) =>
      new Promise<string>((done) =>
        el.addEventListener('buddy-click', (e) => done((e as CustomEvent<{ pet: { id: string } }>).detail.pet.id), {
          once: true,
        }),
      ),
  );
  await pet(page).click();
  expect(await clicked).toBe('blip');
});

test('works from a bare script tag with the sample pet', async ({ page }) => {
  await open(page, '/e2e/fixtures/default.html');
  await expect(page.locator('buddy-lab').locator('.tile')).toHaveText(['Blip']);
});

test('works under a strict content security policy', async ({ page }) => {
  await page.route('**/page.html', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: {
        ...response.headers(),
        'content-security-policy': "default-src 'self'; style-src 'self'; img-src 'self' blob: data:",
      },
    });
  });
  await open(page);
  await expect.poll(() => animations(page)).toBe(1);
  await expect(buddy(page)).toHaveCSS('position', 'fixed');
});

test('searches the pages from the dock, @mobile', async ({ page }) => {
  await open(page);
  await pet(page).hover();
  await expect(buddy(page).locator('.dock')).toBeVisible();
  await buddy(page)
    .getByRole('button', { name: /^Search \(/ })
    .click();
  const dialog = buddy(page).getByRole('dialog', { name: 'Search pages' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('option')).toHaveCount(3);
  await dialog.getByRole('combobox').fill('dem');
  await expect(dialog.getByRole('option')).toHaveText([/Demo/]);
  const sheet = (await dialog.boundingBox())!;
  const view = page.viewportSize()!;
  expect(sheet.x).toBeGreaterThanOrEqual(0);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(buddy(page).locator('[data-key="search"]')).toBeFocused();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`offers only the listed features and the settings a site added, in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, '/e2e/fixtures/custom.html');
    await pet(page).hover();
    // no `search` or lab link: only the settings button is left in the dock
    await expect(buddy(page).locator('[data-key="settings"]')).toBeVisible();
    await expect(buddy(page).locator('[data-key="lab"]')).toBeHidden();
    await expect(buddy(page).locator('[data-key="search"]')).toBeHidden();
    await openMenu(page);
    const menu = buddy(page).getByRole('dialog');
    await expect(menu.getByRole('group', { name: 'Size' })).toBeVisible();
    await expect(menu.getByRole('group', { name: 'Choose a pet' })).toHaveCount(0);
    await expect(menu.getByRole('switch', { name: 'Show tips' })).toHaveAttribute('aria-checked', 'true');
    await expect(menu.getByRole('button', { name: /Hide/ })).toBeVisible();
    await expect(menu.getByRole('button', { name: /Back to the corner/ })).toHaveCount(0);
    await expect(menu.getByRole('switch', { name: 'Wander around' })).toHaveCount(0);
    const inside = (await menu.boundingBox())!;
    const view = page.viewportSize()!;
    expect(inside.x).toBeGreaterThanOrEqual(0);
    expect(inside.x + inside.width).toBeLessThanOrEqual(view.width);

    await menu.getByRole('button', { name: 'Loud' }).click();
    await expect(menu.getByRole('button', { name: 'Loud' })).toHaveAttribute('aria-pressed', 'true');
    // the lab shows the same setting, and it survives a reload
    await expect(page.locator('buddy-lab').getByRole('button', { name: 'Loud' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('buddy-lab').locator('[part="picker"]')).toBeHidden();
    await page.reload();
    await expect(page.locator('buddy-lab').getByRole('button', { name: 'Loud' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // Alt+C is off with `corner`, Alt+H still hides. The shortcut ignores a buddy that has not loaded yet,
    // so wait for it after the reload instead of racing it.
    await expect(pet(page)).toBeVisible();
    await page.keyboard.press('Alt+KeyH');
    await expect(pet(page)).toBeHidden();
  });
}
