import { buddy, expect, open, pet, test } from './helpers';

const PAGE = '/e2e/fixtures/chat.html';

async function openChat(page: Parameters<typeof open>[0]) {
  await open(page, PAGE);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.mage[part="chat"] input')).toBeFocused();
}

const say = async (page: Parameters<typeof open>[0], text: string) => {
  const input = buddy(page).locator('.mage input');
  await input.fill(text);
  await input.press('Enter');
};

test('opens from the dock, shows the reply and closes with Escape', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello from the pet' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).locator('.msg.me')).toHaveText('hi');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('Hello from the pet');
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="chat"]')).toHaveCount(0);
});

test('sends the conversation to the address and nothing else', async ({ page }) => {
  let sent: unknown;
  await page.route('**/api/chat', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ contentType: 'text/plain', body: 'ok' });
  });
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('ok');
  expect(sent).toEqual({ messages: [{ role: 'user', content: 'hi' }] });
});

test('shows a plain apology, not the server error, when the endpoint fails', async ({ page, consoleProblems }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ status: 500, body: 'upstream key sk-secret' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText("Sorry, I couldn't answer that. Try again.");
  await expect(page.locator('body')).not.toContainText('sk-secret');
  await expect(buddy(page).locator('.mage input')).toBeEnabled();
  // the browser itself logs the 500 this test caused on purpose
  consoleProblems.splice(0, consoleProblems.length, ...consoleProblems.filter((m) => !/500/.test(m)));
});

test('shows markup in a reply as text', async ({ page }) => {
  await page.route('**/api/chat', (route) =>
    route.fulfill({ contentType: 'text/plain', body: '<img src=x onerror="window.pwned=1"><b>bold</b>' }),
  );
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('<img src=x onerror="window.pwned=1"><b>bold</b>');
  await expect(buddy(page).locator('.msg img, .msg b')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { pwned?: number }).pwned)).toBeUndefined();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`is readable in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
    await openChat(page);
    await say(page, 'hi');
    await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('Hello');
    for (const selector of ['.msg.me', '.msg:not(.me)']) {
      const colours = await buddy(page)
        .locator(selector)
        .evaluate((el) => {
          const style = getComputedStyle(el);
          return [style.color, style.backgroundColor];
        });
      expect(colours[0]).not.toBe(colours[1]);
    }
  });
}

/** The window's box once its pop-in animation has finished, so a measurement is not mid-flight. */
const sheetBox = async (page: Parameters<typeof open>[0]) => {
  const sheet = buddy(page).locator('.mage .sheet');
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  return sheet.boundingBox();
};

test('rests above the buddy, inside the window, and leaves the page usable', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
  const view = page.viewportSize()!;
  const sheet = (await sheetBox(page))!;
  const sprite = (await pet(page).boundingBox())!;
  expect(sheet.y).toBeGreaterThanOrEqual(0);
  expect(sheet.x).toBeGreaterThanOrEqual(0);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(sprite.y);
  // nothing covers the page: a click in the middle reaches the page, not the buddy
  const hit = await page.evaluate(() => document.elementFromPoint(300, 200)?.closest('sprite-buddy') ?? null);
  expect(hit).toBeNull();
  await page.getByRole('button', { name: 'Wave' }).click();
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
});

test('grows upward as the conversation gets longer', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello again' }));
  await openChat(page);
  const before = (await sheetBox(page))!;
  await say(page, 'one');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('Hello again');
  const after = (await sheetBox(page))!;
  expect(after.height).toBeGreaterThan(before.height);
  expect(after.y + after.height).toBeCloseTo(before.y + before.height, 0);
});

test('swaps between the docked window and the dialog and keeps the conversation', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).locator('.msg:not(.me)')).toHaveText('Hello');
  await buddy(page).getByRole('button', { name: 'Open as a dialog' }).click();
  await expect(buddy(page).locator('.mage')).not.toHaveClass(/docked/);
  await expect(buddy(page).locator('.mage .backdrop')).toBeVisible();
  await expect(buddy(page).locator('.msg')).toHaveText(['hi', 'Hello']);
  // the focused expand button must not light up the header like the message box does
  await expect(buddy(page).locator('.mage .bar.head')).toHaveCSS('box-shadow', 'none');
  await page.reload();
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.mage')).not.toHaveClass(/docked/);
  await buddy(page).getByRole('button', { name: 'Dock next to the buddy' }).click();
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
});

test('becomes a sheet along the bottom on a phone-sized screen @mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  const view = page.viewportSize()!;
  const sheet = (await sheetBox(page))!;
  expect(sheet.x).toBeGreaterThanOrEqual(0);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(view.height);
  expect(sheet.width).toBeGreaterThan(view.width - 24);
});
