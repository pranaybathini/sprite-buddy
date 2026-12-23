import { buddy, expect, open, pet, test } from './helpers';

const PAGE = '/e2e/fixtures/chat.html';

async function openChat(page: Parameters<typeof open>[0]) {
  await open(page, PAGE);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.composer input')).toBeFocused();
}

const say = async (page: Parameters<typeof open>[0], text: string) => {
  const input = buddy(page).locator('.composer input');
  await input.fill(text);
  await input.press('Enter');
};

const reply = (page: Parameters<typeof open>[0]) => buddy(page).locator('.stack .bubble.fresh .words');

test('opens from the dock, greets, shows the reply and closes with Escape', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello from the pet' }));
  await openChat(page);
  await expect(reply(page)).toContainText('What would you like to know?');
  await say(page, 'hi');
  await expect(buddy(page).locator('.stack .pill')).toHaveText('hi');
  await expect(reply(page)).toHaveText('Hello from the pet');
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="chat"]')).toHaveCount(0);
  await expect(buddy(page).locator('.buddy')).not.toHaveClass(/chatting/);
});

test('sends the conversation to the address and nothing else', async ({ page }) => {
  let sent: unknown;
  await page.route('**/api/chat', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ contentType: 'text/plain', body: 'ok' });
  });
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('ok');
  expect(sent).toEqual({ messages: [{ role: 'user', content: 'hi' }] });
});

test('shows a plain apology with a way to try again, not the server error', async ({ page, consoleProblems }) => {
  let calls = 0;
  await page.route('**/api/chat', (route) =>
    ++calls === 1
      ? route.fulfill({ status: 500, body: 'upstream key sk-secret' })
      : route.fulfill({ contentType: 'text/plain', body: 'Back again' }),
  );
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText("Sorry, I couldn't answer that.");
  await expect(page.locator('body')).not.toContainText('sk-secret');
  // the browser itself logs the 500 this test caused on purpose
  consoleProblems.splice(0, consoleProblems.length, ...consoleProblems.filter((m) => !/500/.test(m)));
  await buddy(page).locator('.stack').getByRole('button', { name: 'Try again' }).click();
  await expect(reply(page)).toHaveText('Back again');
});

test('shows markup in a reply as text', async ({ page }) => {
  await page.route('**/api/chat', (route) =>
    route.fulfill({ contentType: 'text/plain', body: '<img src=x onerror="window.pwned=1"><b>bold</b>' }),
  );
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('<img src=x onerror="window.pwned=1"><b>bold</b>');
  await expect(buddy(page).locator('.stack img, .stack b')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { pwned?: number }).pwned)).toBeUndefined();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`is readable in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
    await openChat(page);
    await say(page, 'hi');
    await expect(reply(page)).toHaveText('Hello');
    const pill = await buddy(page)
      .locator('.stack .pill')
      .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
    expect(pill[0]).not.toBe(pill[1]);
    const bubble = await buddy(page)
      .locator('.stack .bubble.fresh')
      .evaluate((el) => [
        getComputedStyle(el.querySelector('.text')!).color,
        getComputedStyle(el.querySelector('.paper')!).fill,
      ]);
    expect(bubble[0]).not.toBe(bubble[1]);
    // an older bubble is quieter but stays opaque, so the page never shows through the words
    await settled(page, '.stack .bubble.old, .stack .bubble.older');
    const old = buddy(page).locator('.stack .bubble.old, .stack .bubble.older').first();
    expect(await old.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });
}

/** The box of a piece of the chat once its entrance animation has finished. */
async function settled(page: Parameters<typeof open>[0], selector: string) {
  const piece = buddy(page).locator(selector).first();
  await piece.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  return piece.boundingBox();
}

test('rests above the buddy, with the composer where the dock was, and leaves the page usable', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
  const view = page.viewportSize()!;
  const stack = (await settled(page, '.stack'))!;
  const composer = (await settled(page, '.composer'))!;
  const sprite = (await pet(page).boundingBox())!;
  expect(stack.x).toBeGreaterThanOrEqual(0);
  expect(stack.x + stack.width).toBeLessThanOrEqual(view.width);
  // the tail reaches into the buddy's head, the rest is above it
  expect(stack.y + stack.height).toBeLessThanOrEqual(sprite.y + 40);
  expect(composer.y).toBeGreaterThanOrEqual(sprite.y + sprite.height - 20);
  expect(composer.y + composer.height).toBeLessThanOrEqual(view.height);
  expect(composer.x + composer.width).toBeLessThanOrEqual(view.width);
  // the dock steps aside for the composer
  await expect(buddy(page).locator('.dock')).toHaveCSS('opacity', '0');
  // nothing covers the page: a click in the middle reaches the page, not the buddy
  const hit = await page.evaluate(() => document.elementFromPoint(300, 200)?.closest('sprite-buddy') ?? null);
  expect(hit).toBeNull();
  await page.getByRole('button', { name: 'Wave' }).click();
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
});

test('grows upward as the conversation gets longer', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello again' }));
  await openChat(page);
  const before = (await settled(page, '.stack'))!;
  await say(page, 'one');
  await expect(reply(page)).toHaveText('Hello again');
  const after = (await settled(page, '.stack'))!;
  expect(after.height).toBeGreaterThan(before.height);
  expect(after.y + after.height).toBeCloseTo(before.y + before.height, 0);
});

test('keeps the conversation and the draft when switching to the dialog and back', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('Hello');
  await buddy(page).locator('.composer input').fill('half a thought');
  await buddy(page).locator('.stack .view').click();
  await expect(buddy(page).locator('.mage')).not.toHaveClass(/docked/);
  await expect(buddy(page).locator('.mage .backdrop')).toBeVisible();
  await expect(buddy(page).locator('.sheet .msg')).toHaveText([/What would you like/, 'hi', 'Hello']);
  await expect(buddy(page).locator('.sheet input')).toHaveValue('half a thought');
  // the focused expand button must not light up the header like the message box does
  await expect(buddy(page).locator('.mage .bar.head')).toHaveCSS('box-shadow', 'none');
  await page.reload();
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.mage')).not.toHaveClass(/docked/);
  await buddy(page).locator('.sheet .view').click();
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
});

test('asks the buddy about a search from the search box', async ({ page }) => {
  let sent: unknown;
  await page.route('**/api/chat', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ contentType: 'text/plain', body: 'It is a calm new tab.' });
  });
  await open(page, PAGE);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="search"]').click();
  await buddy(page).locator('.mage[part="search"] input').fill('stilltab');
  await expect(buddy(page).locator('.result.ask')).toHaveText('Ask Blip about stilltab');
  expect(sent).toBeUndefined();
  await buddy(page).locator('.result.ask').click();
  await expect(reply(page)).toHaveText('It is a calm new tab.');
  expect(sent).toEqual({ messages: [{ role: 'user', content: 'Tell me about stilltab' }] });
});

test('fits a phone-sized screen with the composer in reach @mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  const view = page.viewportSize()!;
  const stack = (await settled(page, '.stack'))!;
  const composer = (await settled(page, '.composer'))!;
  expect(stack.x).toBeGreaterThanOrEqual(0);
  expect(stack.x + stack.width).toBeLessThanOrEqual(view.width);
  expect(composer.x).toBeGreaterThanOrEqual(0);
  expect(composer.x + composer.width).toBeLessThanOrEqual(view.width);
  expect(composer.y + composer.height).toBeLessThanOrEqual(view.height);
  expect(composer.height).toBeGreaterThanOrEqual(44);
});

test('opens the search next to the buddy, not as a blurred box in the middle', async ({ page }) => {
  await open(page, PAGE);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="search"]').click();
  const input = buddy(page).locator('.mage[part="search"] input');
  await expect(input).toBeFocused();
  const sheet = (await settled(page, '.mage[part="search"] .sheet'))!;
  const sprite = (await pet(page).boundingBox())!;
  const view = page.viewportSize()!;
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(sprite.y + 4);
  expect(sheet.x).toBeGreaterThanOrEqual(0);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
  const backdrop = buddy(page).locator('.mage[part="search"] .backdrop');
  await expect(backdrop).toHaveCSS('backdrop-filter', 'none');
  await expect(backdrop).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="search"]')).toHaveCount(0);
});
