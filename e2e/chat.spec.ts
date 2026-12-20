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
