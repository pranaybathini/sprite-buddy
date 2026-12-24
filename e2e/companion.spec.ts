import type { Page } from '@playwright/test';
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
    await expect(buddy(page).locator('.bubble .frame > svg g[filter] > :first-child')).toBeVisible();
    // read in one go: the page's own first line may replace this bubble at any moment
    const drawn = await buddy(page).evaluate((el) => {
      const bubble = el.shadowRoot!.querySelector('.bubble')!;
      const outline = bubble.querySelector('.frame > svg')!;
      return {
        frame: bubble.querySelector('.frame')!.getBoundingClientRect().height,
        width: outline.getBoundingClientRect().width,
        height: outline.getBoundingClientRect().height,
        style: `${outline.querySelector('g[filter] > :first-child')!.tagName}${bubble.className}`,
      };
    });
    expect(drawn.width).toBeGreaterThan(100);
    expect(Math.abs(drawn.height - drawn.frame)).toBeLessThan(2);
    seen.add(drawn.style);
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

const BUTTONS = '/e2e/fixtures/buttons.html';
const tool = (page: Page, key: string) => buddy(page).locator(`.dock [data-key="${key}"]`);
const centre = (at: { x: number; y: number; width: number; height: number }) =>
  [at.x + at.width / 2, at.y + at.height / 2] as const;

/** Where a button's tooltip is drawn. It is a pseudo-element, so its place is worked out from its styles. */
const tooltip = (page: Page, key: string) =>
  tool(page, key).evaluate((el) => {
    const style = getComputedStyle(el, '::after');
    const left = el.getBoundingClientRect().left + parseFloat(style.left) + new DOMMatrix(style.transform).e;
    return { left, right: left + parseFloat(style.width), text: style.content };
  });

for (const scheme of ['light', 'dark'] as const) {
  test(`lets the page style the dock buttons, in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await open(page, BUTTONS);
    await expect(tool(page, 'chat')).toHaveCSS('background-color', 'rgb(15, 118, 110)');
    await expect(tool(page, 'chat')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await tool(page, 'chat').hover();
    await expect(tool(page, 'chat')).toHaveCSS('background-color', 'rgb(17, 94, 89)');
    // the keyboard, because a click alone does not show a focus ring
    await pet(page).focus();
    await page.keyboard.press('Tab');
    await tool(page, 'chat').focus();
    await expect(tool(page, 'chat')).toHaveCSS('outline-color', 'rgb(200, 0, 0)');
    // the shared part reaches every button, and the others keep the colours of the scheme
    for (const key of ['search', 'chat', 'settings', 'lab'])
      await expect(tool(page, key)).toHaveCSS('border-top-left-radius', '8px');
    await expect(tool(page, 'search')).toHaveCSS(
      'color',
      scheme === 'light' ? 'rgb(85, 88, 115)' : 'rgb(174, 178, 208)',
    );
  });

  test(`shows the page's own icons inside the dock buttons, in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await open(page, BUTTONS);
    for (const [key, icon] of [
      ['chat', 'svg[slot="icon-chat"]'],
      ['settings', 'img[slot="icon-settings"]'],
    ]) {
      const button = (await tool(page, key).boundingBox())!;
      const drawn = (await page.locator(icon).boundingBox())!;
      expect(drawn.width).toBe(16);
      expect(drawn.height).toBeLessThanOrEqual(16);
      expect(button).toMatchObject({ width: 30, height: 30 });
      for (const i of [0, 1]) expect(centre(drawn)[i]).toBeCloseTo(centre(button)[i], 0);
    }
    await expect(page.locator('svg[slot="icon-chat"]')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(tool(page, 'search').locator('svg')).toBeVisible();
    // the picture's own text does not replace the button's name
    await expect(buddy(page).getByRole('button', { name: 'Settings', exact: true })).toBeVisible();
  });
}

test("opens the chat from a click on the page's own icon, even when it is a link @mobile", async ({ page }) => {
  await open(page, BUTTONS);
  const message = buddy(page).getByRole('textbox', { name: 'Your message' });
  const icon = page.locator('[slot="icon-chat"]');
  await pet(page).hover();
  await page.mouse.click(...centre((await icon.boundingBox())!));
  await expect(message).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(message).toHaveCount(0);

  await buddy(page).evaluate((el) => {
    const link = Object.assign(document.createElement('a'), { href: '/demo/', slot: 'icon-chat', textContent: 'go' });
    el.querySelector('[slot="icon-chat"]')!.replaceWith(link);
  });
  await page.mouse.click(...centre((await icon.boundingBox())!));
  await expect(message).toBeVisible();
  expect(page.url()).toContain(BUTTONS);
});

test('never stops the keyboard inside an icon and lets the page size it', async ({ page, browserName }) => {
  await open(page, BUTTONS);
  await buddy(page).evaluate((el) => {
    const link = Object.assign(document.createElement('a'), { href: '/demo/', slot: 'icon-search', textContent: 'go' });
    el.append(link);
  });
  await page.addStyleTag({ content: '[slot="icon-chat"] { width: 22px; height: 22px }' });
  expect(await page.locator('[slot="icon-chat"]').boundingBox()).toMatchObject({ width: 22, height: 22 });
  await tool(page, 'search').focus();
  // Safari only tabs to buttons with Option held, unless the visitor changed a system setting
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(tool(page, 'chat')).toBeFocused();
});

test('keeps the icons out of the page when there is no dock', async ({ page }) => {
  await open(page, BUTTONS);
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await expect(page.locator('[slot="icon-chat"]')).toBeVisible();
  await buddy(page).evaluate((el: HTMLElement & { hide(): void }) => el.hide());
  await expect(page.locator('[slot="icon-chat"]')).toBeHidden();
  expect(await height()).toBe(before);
  await buddy(page).evaluate((el: HTMLElement & { show(): void }) => el.show());
  await expect(page.locator('[slot="icon-chat"]')).toBeVisible();
  await buddy(page).evaluate((el) => el.setAttribute('inline', ''));
  await expect(page.locator('[slot="icon-chat"]')).toBeHidden();
});

test("keeps the page's own words on the screen, at either edge", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, BUTTONS);
  const width = page.viewportSize()!.width;
  await tool(page, 'lab').hover();
  const right = await tooltip(page, 'lab');
  expect(right.text).toBe('"Meet all of our pets"');
  expect(right.right).toBeLessThanOrEqual(width);
  // it only moves as far as it has to
  expect(right.right).toBeGreaterThan(width - 20);

  await pet(page).focus();
  for (let i = 0; i < 30; i++) await page.keyboard.press('Shift+ArrowLeft');
  await tool(page, 'search').hover();
  await expect.poll(async () => (await tooltip(page, 'search')).left).toBeGreaterThanOrEqual(0);
  expect((await tooltip(page, 'search')).left).toBeLessThan(20);
});

test('keeps the default words on the screen too', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await pet(page).focus();
  for (let i = 0; i < 30; i++) await page.keyboard.press('Shift+ArrowLeft');
  await tool(page, 'search').hover();
  await expect.poll(async () => (await tooltip(page, 'search')).left).toBeGreaterThanOrEqual(0);
});
