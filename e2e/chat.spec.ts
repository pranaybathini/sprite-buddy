import type { Page } from '@playwright/test';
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

for (const [deviceScaleFactor, filter] of [
  [1, /^none$/],
  [2, /^url\(/],
] as const) {
  test.describe(`on a screen with ${deviceScaleFactor} pixels to the CSS pixel`, () => {
    test.use({ deviceScaleFactor });

    // moving ink by parts of a pixel leaves nicks in the outline when there are no pixels to spare
    test(`the hand-drawn wobble is ${deviceScaleFactor === 1 ? 'left out' : 'drawn'}`, async ({ page }) => {
      await openChat(page);
      await expect(buddy(page).locator('.stack .bubble svg > g')).toHaveCSS('filter', filter);
    });
  });
}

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

/** How far apart two CSS colours are, by the WCAG formula. Small text needs 4.5. */
function contrast(one: string, two: string) {
  const [light, dark] = [one, two]
    .map((color) => (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => Number(v) / 255))
    .map((rgb) => rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)))
    .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b)
    .sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** The colours of the first match: its words, and the paper or background they are on. */
const colours = (page: Parameters<typeof open>[0], selector: string) =>
  buddy(page)
    .locator(selector)
    .first()
    .evaluate((el) => {
      const paper = el.querySelector('.paper');
      const words = getComputedStyle(el.querySelector('.text') ?? el);
      return [words.color, paper ? getComputedStyle(paper).fill : words.backgroundColor] as const;
    });

for (const scheme of ['light', 'dark'] as const) {
  test(`is readable in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
    await openChat(page);
    await expect(buddy(page)).toHaveAttribute('data-scheme', scheme);
    await say(page, 'hi');
    await expect(reply(page)).toHaveText('Hello');
    for (const words of ['.stack .pill', '.stack .bubble.fresh', '.stack .bubble.old, .stack .bubble.older'])
      expect(contrast(...(await colours(page, words))), words).toBeGreaterThanOrEqual(4.5);
    // an older bubble is quieter but stays opaque, so the page never shows through the words
    await settled(page, '.stack .bubble.old, .stack .bubble.older');
    const old = buddy(page).locator('.stack .bubble.old, .stack .bubble.older').first();
    expect(await old.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await buddy(page).locator('.utility .tools .view').click();
    for (const words of ['.log .msg', '.log .msg.me'])
      expect(contrast(...(await colours(page, words))), words).toBeGreaterThanOrEqual(4.5);
  });
}

test("keeps the visitor's words readable on an accent colour that needs dark text", async ({ page }) => {
  await page.addInitScript(() =>
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.cssText = '--buddy-accent: #ffd400; --buddy-on-accent: #111111';
    }),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('Hello');
  await buddy(page).locator('.utility .tools .view').click();
  expect(contrast(...(await colours(page, '.log .msg.me')))).toBeGreaterThanOrEqual(4.5);
});

/** The box of a piece of the chat once its entrance animation has finished. */
async function settled(page: Parameters<typeof open>[0], selector: string) {
  const piece = buddy(page).locator(selector).first();
  await piece.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  return piece.boundingBox();
}

test('rests the bubbles above the buddy and the composer beside it, and leaves the page usable', async ({ page }) => {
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
  // level with the buddy and next to it, not underneath
  expect(composer.x + composer.width).toBeLessThanOrEqual(sprite.x + 2);
  const middle = composer.y + composer.height / 2;
  expect(middle).toBeGreaterThan(sprite.y);
  expect(middle).toBeLessThan(sprite.y + sprite.height);
  expect(composer.x).toBeGreaterThanOrEqual(0);
  // the dock steps aside for the composer
  await expect(buddy(page).locator('.dock')).toBeHidden();
  // nothing covers the page: a click in the middle reaches the page, not the buddy
  const hit = await page.evaluate(() => document.elementFromPoint(300, 200)?.closest('sprite-buddy') ?? null);
  expect(hit).toBeNull();
  await page.getByRole('button', { name: 'Wave' }).click();
  await expect(buddy(page).locator('.mage')).toHaveClass(/docked/);
});

test('grows away from the buddy as it fills, with the newest bubble next to the buddy', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello again' }));
  await openChat(page);
  const before = (await settled(page, '.stack'))!;
  await say(page, 'one');
  await expect(reply(page)).toHaveText('Hello again');
  const after = (await settled(page, '.stack'))!;
  expect(after.y + after.height).toBeCloseTo(before.y + before.height, 0);
  expect(after.height).toBeLessThanOrEqual(320);
  const newest = (await buddy(page).locator('.feed .bubble.fresh').boundingBox())!;
  expect(newest.y + newest.height).toBeGreaterThan(after.y + after.height - 40);
});

test('keeps the conversation and the draft when switching to the dialog and back', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('Hello');
  await buddy(page).locator('.composer input').fill('half a thought');
  await buddy(page).locator('.utility .tools .view').click();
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
  // the panel tucks behind the buddy's head, which stays in front of it
  expect(sheet.y + sheet.height).toBeGreaterThan(sprite.y + 20);
  expect(sheet.y + sheet.height).toBeLessThanOrEqual(sprite.y + 50);
  expect(
    await buddy(page)
      .locator('.buddy')
      .evaluate((el) => getComputedStyle(el).zIndex),
  ).toBe('2');
  // the input is the first thing in the panel
  expect(await buddy(page).locator('.mage[part="search"] .sheet > :first-child').getAttribute('class')).toBe('bar');
  expect(sheet.x).toBeGreaterThanOrEqual(0);
  expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
  const backdrop = buddy(page).locator('.mage[part="search"] .backdrop');
  await expect(backdrop).toHaveCSS('backdrop-filter', 'none');
  await expect(backdrop).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="search"]')).toHaveCount(0);
});

test('keeps the search box clear of the dock when the buddy is near the top', async ({ page }) => {
  await open(page, PAGE);
  const box = (await pet(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(120, 120, { steps: 10 });
  await page.mouse.up();
  await buddy(page)
    .locator('.buddy')
    .evaluate((el) => el.dispatchEvent(new Event('pointerleave')));
  await page.keyboard.press('Control+k');
  await expect(buddy(page).locator('.dock')).toBeHidden();
  const sheet = (await settled(page, '.mage[part="search"] .sheet'))!;
  const sprite = (await pet(page).boundingBox())!;
  expect(sheet.y).toBeGreaterThanOrEqual(sprite.y + sprite.height);
});

test('draws replies as Markdown with links that are safe to follow', async ({ page }) => {
  await page.route('**/api/chat', (route) =>
    route.fulfill({
      contentType: 'text/plain',
      body: 'Run **this**:\n\n```\nnpm i x\n```\n\nSee [the guide](https://example.com/g) or [bad](javascript:alert(1)).',
    }),
  );
  await openChat(page);
  await say(page, 'help');
  const bubble = buddy(page).locator('.stack .bubble.fresh');
  await expect(bubble.locator('strong')).toHaveText('this');
  await expect(bubble.locator('pre code')).toHaveText('npm i x');
  const link = bubble.locator('a');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(bubble).toContainText('[bad](javascript:alert(1))');
});

test('stops animating for visitors who ask for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await say(page, 'hi');
  await expect(reply(page)).toHaveText('Hello');
  const names = await buddy(page)
    .locator('.stack .bubble, .composer, .chip')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
  expect(new Set(names)).toEqual(new Set(['none']));
});

for (const scheme of ['light', 'dark'] as const) {
  test(`keeps older messages readable in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
    await openChat(page);
    await expect(buddy(page)).toHaveAttribute('data-scheme', scheme);
    await say(page, 'one');
    await expect(reply(page)).toHaveText('Hello');
    await say(page, 'two');
    await expect(reply(page)).toHaveText('Hello');
    const pills = buddy(page).locator('.stack .pill.old, .stack .pill.older');
    const ratios = (
      await pills.evaluateAll((els) =>
        els.map((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor] as const),
      )
    ).map((pair) => contrast(...pair));
    expect(ratios.length).toBeGreaterThan(0);
    for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}

test('closes the chat and the search with Escape after clicking somewhere else on the page', async ({ page }) => {
  await open(page, PAGE);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.mage[part="chat"]')).toBeVisible();
  await page.mouse.click(300, 300);
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="chat"]')).toHaveCount(0);
  await page.keyboard.press('Control+k');
  await expect(buddy(page).locator('.mage[part="search"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.mage[part="search"]')).toHaveCount(0);
});

type Rect = { x: number; y: number; width: number; height: number };
const overlap = (a: Rect, b: Rect) =>
  Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 &&
  Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1;

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 700 },
  { name: 'small phone', width: 320, height: 568 },
];
const CORNERS = [
  { name: 'top left', x: 0, y: 0 },
  { name: 'top right', x: 1, y: 0 },
  { name: 'bottom left', x: 0, y: 1 },
  { name: 'bottom right', x: 1, y: 1 },
];

/** The corner the buddy is nearest to, written as in CORNERS. */
async function cornerOf(page: Parameters<typeof open>[0]) {
  const { x, y, width, height } = (await pet(page).boundingBox())!;
  const view = page.viewportSize()!;
  return { x: Math.round((x + width / 2) / view.width), y: Math.round((y + height / 2) / view.height) };
}

async function grab(page: Parameters<typeof open>[0]) {
  const from = (await pet(page).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
}

async function dragTo(page: Parameters<typeof open>[0], corner: { x: number; y: number }) {
  const view = page.viewportSize()!;
  await grab(page);
  // ends inside the window, because Playwright's Firefox does not deliver a drag or a release outside it
  await page.mouse.move(corner.x ? view.width - 2 : 2, corner.y ? view.height - 2 : 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(250);
  expect(corner).toMatchObject(await cornerOf(page));
}

const rectOf = async (page: Parameters<typeof open>[0], selector: string) => {
  const piece = buddy(page).locator(selector).first();
  // a bubble that is drawn again cancels its entrance, which counts as finished here
  await piece.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
  });
  return (await piece.boundingBox())!;
};

async function openDocked(page: Parameters<typeof open>[0], corner: { x: number; y: number }) {
  await open(page, PAGE);
  await dragTo(page, corner);
  await pet(page).hover();
  await buddy(page).locator('.dock [data-key="chat"]').click();
  await expect(buddy(page).locator('.composer input')).toBeFocused();
}

for (const view of VIEWPORTS) {
  for (const corner of CORNERS) {
    const where = `${view.name}, buddy in the ${corner.name} @mobile`;

    test(`docked chat keeps its controls in a row of their own (${where})`, async ({ page }) => {
      await page.setViewportSize(view);
      await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'A reply' }));
      await openDocked(page, corner);
      const inView = (r: Rect) =>
        r.x >= -0.5 && r.y >= -0.5 && r.x + r.width <= view.width + 0.5 && r.y + r.height <= view.height + 0.5;

      // with no history the controls are still there
      const tools = await rectOf(page, '.utility .tools');
      expect(inView(tools)).toBe(true);
      await expect(buddy(page).locator('.utility .earlier')).toBeHidden();
      // the buttons sit on the outline of the bubble furthest from the buddy, and never on words or chips
      const onOutline = async () => {
        const button = await rectOf(page, '.utility .tools .close');
        const bubble = await rectOf(page, '.feed > :first-child');
        const below = await buddy(page).locator('.stack.below').count();
        const edge = below ? bubble.y + bubble.height : bubble.y;
        expect(button.y).toBeLessThan(edge - 4);
        expect(button.y + button.height).toBeGreaterThan(edge + 4);
        expect(button.x).toBeGreaterThanOrEqual(bubble.x);
        expect(button.x + button.width).toBeLessThanOrEqual(bubble.x + bubble.width);
      };
      const clearOfWords = async () => {
        const row = await rectOf(page, '.utility .tools');
        for (const piece of await buddy(page).locator('.feed .words, .feed .chip, .feed .pill').all()) {
          const box = await piece.boundingBox();
          if (box) expect(overlap(row, box)).toBe(false);
        }
      };
      await onOutline();
      await clearOfWords();
      for (const word of ['one', 'two', 'three', 'four']) {
        await say(page, word);
        await expect(reply(page)).toHaveText('A reply');
      }
      // still on the outline, with a history indicator beside them
      const after = await rectOf(page, '.utility .tools');
      expect(after.x).toBe(tools.x);
      expect(inView(after)).toBe(true);
      await onOutline();
      await clearOfWords();
      const earlier = await rectOf(page, '.utility .earlier');
      // on the far side of the row, which is mirrored when the buddy is on the left
      if (corner.x) expect(earlier.x + earlier.width).toBeLessThanOrEqual(after.x);
      else expect(earlier.x).toBeGreaterThanOrEqual(after.x + after.width);
      expect(inView(earlier)).toBe(true);

      // and they never sit on the composer or the buddy
      const sprite = (await pet(page).boundingBox())!;
      const composer = await rectOf(page, '.composer');
      expect(overlap(after, composer)).toBe(false);
      expect(overlap(after, sprite)).toBe(false);
      expect(after.width).toBeGreaterThanOrEqual(60);
      const hit = await buddy(page).locator('.utility .tools .iconbtn').first().boundingBox();
      expect(hit!.width).toBeGreaterThanOrEqual(28);

      // opening the history keeps them on the screen and off the words, even when it is long enough to scroll
      await buddy(page).locator('.utility .earlier').click();
      const opened = await rectOf(page, '.utility .tools');
      expect(opened.x).toBe(tools.x);
      expect(inView(opened)).toBe(true);
      const scrolls = await buddy(page)
        .locator('.feed')
        .evaluate((el) => el.scrollHeight - el.clientHeight > 1);
      if (scrolls) expect(overlap(opened, await rectOf(page, '.feed'))).toBe(false);
      else await clearOfWords();
      expect(inView(composer)).toBe(true);
    });

    test(`expanded chat is centred in the window whatever the buddy does (${where})`, async ({ page }) => {
      await page.setViewportSize(view);
      await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'A reply' }));
      await openDocked(page, corner);
      await say(page, 'hello');
      await expect(reply(page)).toHaveText('A reply');
      await buddy(page).locator('.composer input').fill('half typed');
      await buddy(page).locator('.utility .tools .view').click();

      const sheet = await rectOf(page, '.mage.dialog .sheet');
      expect(Math.abs(sheet.x + sheet.width / 2 - view.width / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(sheet.y + sheet.height / 2 - view.height / 2)).toBeLessThanOrEqual(1);
      expect(sheet.x).toBeGreaterThanOrEqual(0);
      expect(sheet.y).toBeGreaterThanOrEqual(0);
      expect(sheet.width).toBeLessThanOrEqual(view.width);
      expect(sheet.height).toBeLessThanOrEqual(view.height);
      expect(sheet.width).toBeGreaterThanOrEqual(Math.min(view.width - 16, 400));
      await expect(buddy(page).locator('.sheet .head .view')).toBeVisible();
      await expect(buddy(page).locator('.sheet .head [aria-label="Close chat"]')).toBeVisible();
      await expect(buddy(page).locator('.sheet input')).toBeFocused();
      await expect(buddy(page).locator('.sheet input')).toHaveValue('half typed');
      await expect(buddy(page).locator('.sheet .log')).toContainText('hello');

      await buddy(page).locator('.sheet .head .view').click();
      await expect(buddy(page).locator('.composer input')).toHaveValue('half typed');
      await expect(buddy(page).locator('.feed')).toContainText('A reply');
    });

    test(`search stays inside the window and the buddy never covers a result (${where})`, async ({ page }) => {
      await page.setViewportSize(view);
      await open(page, PAGE);
      await dragTo(page, corner);
      await page.keyboard.press('Control+k');
      await expect(buddy(page).locator('.mage[part="search"] input')).toBeFocused();
      const sheet = await rectOf(page, '.mage[part="search"] .sheet');
      const sprite = (await pet(page).boundingBox())!;
      expect(sheet.x).toBeGreaterThanOrEqual(-0.5);
      expect(sheet.y).toBeGreaterThanOrEqual(-0.5);
      expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width + 0.5);
      expect(sheet.y + sheet.height).toBeLessThanOrEqual(view.height + 0.5);
      const rows = buddy(page).locator('.mage[part="search"] .result');
      await expect(rows.first()).toBeVisible();
      for (let i = 0; i < (await rows.count()); i++) {
        const row = await rows.nth(i).boundingBox();
        if (row) expect(overlap(row, sprite)).toBe(false);
      }
      await expect(buddy(page).locator('.mage[part="search"] .sheet')).toHaveCSS('border-top-width', '1px');
    });
  }
}

test('keeps showing the newest words of a long reply as it streams in, and again after the visitor sends something', async ({
  page,
}) => {
  const long = Array.from({ length: 30 }, (_, i) => `Line ${i + 1} of a long answer.`).join('\n\n');
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: long }));
  await openChat(page);
  await say(page, 'tell me everything');
  await expect(buddy(page).locator('.feed')).toContainText('Line 30');
  const atBottom = () =>
    buddy(page)
      .locator('.feed')
      .evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight < 4);
  await expect.poll(atBottom).toBe(true);
  await buddy(page)
    .locator('.feed')
    .evaluate((el) => (el.scrollTop = 0));
  await say(page, 'again');
  await expect(buddy(page).locator('.feed')).toContainText('again');
  await page.waitForTimeout(300);
  expect(await atBottom()).toBe(true);
});

/** Puts a text field on the page, as a site's own form would. */
const addField = (page: Page) =>
  page.evaluate(() => {
    const field = Object.assign(document.createElement('input'), { id: 'email', type: 'text' });
    document.querySelector('main')!.append(field);
  });

/** What has the keyboard, inside the buddy or on the page. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const inner = document.activeElement?.shadowRoot?.activeElement ?? document.activeElement;
    return inner?.getAttribute('aria-label') ?? inner?.id ?? '';
  });

/** Answers when `finish` is called, so a test can act while the reply is on its way. */
async function slowReply(page: Page) {
  let finish!: () => void;
  const ready = new Promise<void>((resolve) => (finish = resolve));
  await page.route('**/api/chat', async (route) => {
    await ready;
    await route.fulfill({ contentType: 'text/plain', body: 'The whole answer' });
  });
  return finish;
}

test('Enter in the box does not cut off a reply that is on its way', async ({ page }) => {
  const finish = await slowReply(page);
  await openChat(page);
  await say(page, 'hi');
  await expect(buddy(page).getByRole('button', { name: 'Stop' })).toBeVisible();
  await page.keyboard.press('Enter');
  await buddy(page).locator('.composer input').fill('next');
  await page.keyboard.press('Enter');
  finish();
  await expect(reply(page)).toHaveText('The whole answer');
  await expect(buddy(page).locator('.composer input')).toHaveValue('next');
});

test('a reply that arrives leaves the keyboard where the visitor is typing', async ({ page }) => {
  const finish = await slowReply(page);
  await openChat(page);
  await addField(page);
  await say(page, 'hi');
  await page.locator('#email').click();
  await page.keyboard.type('me@');
  finish();
  await expect(reply(page)).toHaveText('The whole answer');
  await expect(buddy(page).getByRole('button', { name: 'Send' })).toBeVisible();
  await page.keyboard.type('example.com');
  await expect(page.locator('#email')).toHaveValue('me@example.com');
});

test("Escape in the page's own field or dialog leaves the chat open", async ({ page }) => {
  await openChat(page);
  await addField(page);
  await page.locator('#email').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#email')).toBeFocused();
  await expect(buddy(page).locator('.composer')).toBeVisible();

  await page.evaluate(() => {
    const dialog = document.createElement('dialog');
    dialog.append(Object.assign(document.createElement('button'), { textContent: 'Fine' }));
    document.body.append(dialog);
    dialog.showModal();
  });
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(buddy(page).locator('.composer')).toBeVisible();
});

test('the expanded chat keeps the Tab key inside, in both directions', async ({ page }) => {
  await openChat(page);
  await buddy(page).getByRole('button', { name: 'Expand the conversation' }).click();
  await expect(buddy(page).locator('.dialog .sheet')).toBeVisible();
  await buddy(page).locator('form input').fill('draft');
  for (const [key, names] of [
    ['Tab', ['Send', 'Shrink the conversation', 'Close chat', 'Chat with Blip', 'Your message']],
    ['Shift+Tab', ['Chat with Blip', 'Close chat', 'Shrink the conversation', 'Send', 'Your message']],
  ] as const)
    for (const name of names) {
      await page.keyboard.press(key);
      expect(await focused(page)).toBe(name);
    }
});

test('the keyboard never lands on the dock while the chat covers it', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Hello' }));
  await openChat(page);
  await expect(buddy(page).locator('.dock')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(buddy(page).locator('.dock [data-key="chat"]')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+k');
  await page.keyboard.type('zebra');
  await page.keyboard.press('Enter');
  await expect(reply(page)).toHaveText('Hello');
  await expect(buddy(page).locator('.composer input')).toBeFocused();
});

/** Everything the compact chat shows, measured in one go. */
const measure = (page: Parameters<typeof open>[0]) =>
  buddy(page).evaluate((el) => {
    const root = el.shadowRoot!;
    const rects = (selector: string) =>
      [...root.querySelectorAll<HTMLElement>(selector)]
        .map((node) => node.getBoundingClientRect())
        .filter((r) => r.width > 0)
        .map(({ x, y, width, height }) => ({ x, y, width, height }));
    return {
      pet: rects('.pet')[0],
      stack: rects('.stack'),
      controls: rects('.utility .iconbtn, .utility .earlier'),
      composer: rects('.composer'),
      bubbles: rects('.feed > .bubble .text, .feed > .pill'),
      tail: rects('.feed .fresh svg > g > g')[0],
      newest: rects('.feed .fresh .text')[0],
    };
  });

/** What is wrong with where the compact chat is: a piece off the screen, on another one, or off the buddy. */
async function misplaced(page: Parameters<typeof open>[0]) {
  const view = page.viewportSize()!;
  const at = await measure(page);
  const problems: string[] = [];
  for (const piece of ['stack', 'controls', 'composer'] as const)
    for (const r of at[piece])
      if (r.x < -0.5 || r.y < -0.5 || r.x + r.width > view.width + 0.5 || r.y + r.height > view.height + 0.5)
        problems.push(`${piece} is off the screen`);
  for (const r of at.bubbles)
    if (r.x < -0.5 || r.x + r.width > view.width + 0.5) problems.push('a bubble is off the screen');
  if (overlap(at.stack[0], at.composer[0])) problems.push('the bubbles are on the composer');
  if (at.composer[0].width < 140) problems.push('the composer is too narrow to write in');
  const tip = at.tail.x + at.tail.width / 2;
  if (tip < at.pet.x || tip > at.pet.x + at.pet.width) problems.push('the tail does not point at the buddy');
  return problems.map((problem) => `${problem} with the buddy at ${Math.round(at.pet.x)}, ${Math.round(at.pet.y)}`);
}

async function chatWithHistory(page: Parameters<typeof open>[0]) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'A reply' }));
  await openChat(page);
  for (const word of ['one', 'two']) {
    await say(page, word);
    await expect(reply(page)).toHaveText('A reply');
  }
}

for (const width of [320, 375, 390]) {
  test(`keeps the whole chat on a ${width}px screen wherever the buddy is @mobile`, async ({ page }) => {
    const view = { width, height: 640 };
    await page.setViewportSize(view);
    await chatWithHistory(page);
    const problems: string[] = [];
    for (const size of ['S', 'M', 'L']) {
      await buddy(page).evaluate((el, value) => el.setAttribute('size', value), size);
      await expect(buddy(page).locator('[part="sprite"]')).toHaveCSS(
        'width',
        { S: '80px', M: '104px', L: '136px' }[size]!,
      );
      await grab(page);
      for (const y of [view.height - 2, view.height / 2, 2])
        for (let x = 2; x < width; x += 12) {
          await page.mouse.move(x, y);
          problems.push(...(await misplaced(page)).map((problem) => `${size}: ${problem}`));
        }
      await page.mouse.up();
    }
    expect(problems).toEqual([]);
  });
}

for (const view of [
  { width: 640, height: 300 },
  { width: 320, height: 256 },
]) {
  const where = `a ${view.width} by ${view.height} window`;

  for (const chat of [true, false]) {
    test(`shows search results in ${where}, ${chat ? 'with' : 'without'} a chat`, async ({ page }) => {
      await page.setViewportSize(view);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, PAGE);
      if (!chat) await buddy(page).evaluate((el) => el.removeAttribute('chat-url'));
      for (const y of [view.height - 2, 2]) {
        await grab(page);
        await page.mouse.move(view.width - 2, y, { steps: 4 });
        await page.mouse.up();
        await page.keyboard.press('Control+k');
        await expect(buddy(page).locator('.result').nth(1)).toBeVisible();
        const sheet = (await buddy(page).locator('.mage[part="search"] .sheet').boundingBox())!;
        expect(sheet.x).toBeGreaterThanOrEqual(0);
        expect(sheet.y).toBeGreaterThanOrEqual(0);
        expect(sheet.x + sheet.width).toBeLessThanOrEqual(view.width);
        expect(sheet.y + sheet.height).toBeLessThanOrEqual(view.height);
        // a visitor can click them: nothing is in front, not even the buddy
        for (const i of [0, 1]) {
          const row = buddy(page).locator('.result').nth(i);
          const { x, y: top, width, height } = (await row.boundingBox())!;
          for (const across of [0.1, 0.5, 0.9])
            expect(
              await buddy(page).evaluate(
                (el, [px, py]) => el.shadowRoot!.elementFromPoint(px, py)?.closest('.result')?.id,
                [x + width * across, top + height / 2],
              ),
            ).toBe(await row.getAttribute('id'));
        }
        await page.keyboard.press('Escape');
      }
    });
  }

  test(`keeps the whole chat in ${where}`, async ({ page }) => {
    await page.setViewportSize(view);
    await chatWithHistory(page);
    const problems: string[] = [];
    await grab(page);
    for (const y of [view.height - 2, view.height / 2, 2])
      for (let x = 2; x < view.width; x += 40) {
        await page.mouse.move(x, y);
        problems.push(...(await misplaced(page)));
      }
    await page.mouse.up();
    expect(problems).toEqual([]);
  });
}

/** Answers the next question by hand: each call to the returned function sends one more piece. */
async function answerByHand(page: Parameters<typeof open>[0]) {
  await page.evaluate(() => {
    const real = window.fetch;
    const stream = new ReadableStream<Uint8Array>({
      start: (controller) => void Object.assign(window, { piece: controller }),
    });
    window.fetch = () => ((window.fetch = real), Promise.resolve(new Response(stream)));
  });
  return (text: string) =>
    page.evaluate((words) => {
      const { piece } = window as unknown as { piece: ReadableStreamDefaultController<Uint8Array> };
      if (words) piece.enqueue(new TextEncoder().encode(words));
      else piece.close();
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }, text);
}

const lines = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `Line ${from + i}.\n\n`).join('');

/** The lines of the conversation that are in view in the compact chat. */
const inView = (page: Parameters<typeof open>[0]) =>
  buddy(page).evaluate((el) => {
    const feed = el.shadowRoot!.querySelector('.feed')!;
    const { top, bottom } = feed.getBoundingClientRect();
    return [...feed.querySelectorAll('p, .pill')]
      .filter((p) => p.getBoundingClientRect().top > top - 4 && p.getBoundingClientRect().bottom < bottom + 4)
      .map((p) => p.textContent);
  });

for (const corner of [CORNERS[1], CORNERS[3]]) {
  test(`follows the newest words, and leaves a visitor who is reading alone, in the ${corner.name}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: 'Short.' }));
    await openDocked(page, corner);
    const write = await answerByHand(page);
    await say(page, 'tell me everything');
    await write(lines(1, 20));
    expect(await inView(page)).toContain('Line 20.');
    await write(lines(21, 25));
    expect(await inView(page)).toContain('Line 25.');

    // reading an earlier part: what arrives next does not move the page of someone who is reading
    const feed = buddy(page).locator('.feed');
    await feed.evaluate((el) => (el.scrollTop -= 200));
    await page.waitForTimeout(50);
    const reading = await inView(page);
    expect(reading).not.toContain('Line 25.');
    await buddy(page).locator('.utility .tools .view').click();
    await buddy(page).locator('.sheet .view').click();
    expect(await inView(page)).toEqual(reading);
    await write(lines(26, 30));
    expect(await inView(page)).toEqual(reading);
    await write('');

    // a new question goes back to the newest words
    await expect(buddy(page).locator('.send')).toHaveAttribute('aria-label', 'Send');
    await say(page, 'and now?');
    await expect(reply(page)).toHaveText('Short.');
    await expect.poll(() => inView(page)).toEqual(expect.arrayContaining(['and now?', 'Short.']));
    // and they are still there after a look at the other view
    await buddy(page).locator('.utility .tools .view').click();
    await buddy(page).locator('.sheet .view').click();
    expect(await inView(page)).toEqual(expect.arrayContaining(['and now?', 'Short.']));
  });
}

test('opens the expanded chat at the newest words, and goes back to the same place in it', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: lines(1, 40) }));
  await openChat(page);
  await say(page, 'tell me everything');
  await expect(buddy(page).locator('.feed')).toContainText('Line 40.');
  await buddy(page).locator('.utility .tools .view').click();
  const log = buddy(page).locator('.log');
  // the first time it opens at the newest words
  expect(await log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(4);
  await log.evaluate((el) => (el.scrollTop = 200));
  await page.waitForTimeout(50);
  await buddy(page).locator('.sheet .view').click();
  await buddy(page).locator('.utility .tools .view').click();
  expect(await log.evaluate((el) => el.scrollTop)).toBe(200);
});

for (const corner of CORNERS) {
  test(`keeps its bubbles at the buddy on a right-to-left page (${corner.name})`, async ({ page }) => {
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => (document.dir = 'rtl')));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let answer = 'مرحبا';
    await page.route('**/api/chat', (route) => route.fulfill({ contentType: 'text/plain', body: answer }));
    await openDocked(page, corner);
    await say(page, 'hi');
    await expect(reply(page)).toHaveText('مرحبا');
    expect(await misplaced(page)).toEqual([]);
    const { pet: sprite, newest } = await measure(page);
    // the short bubble hangs from the same edge as the buddy, not from the far side of the column
    if (corner.x) expect(newest.x + newest.width).toBeCloseTo(sprite.x + sprite.width, -1);
    else expect(newest.x).toBeCloseTo(sprite.x, -1);
    const words = buddy(page).locator('.stack .bubble.fresh .text');
    await expect(words).toHaveCSS('direction', 'rtl');
    answer = 'Hello there?';
    await say(page, 'مرحبا');
    await expect(reply(page)).toHaveText('Hello there?');
    // words in either language read the right way, so a question mark stays at the end of its sentence
    await expect(words).toHaveCSS('direction', 'ltr');
    await expect(buddy(page).locator('.stack .pill').last()).toHaveCSS('direction', 'rtl');
  });
}

test('writes in letters that do not make a phone zoom the page @mobile', async ({ page }) => {
  await openChat(page);
  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  // iPhones zoom in on a box with letters smaller than 16px when it gets the focus
  const smallest = coarse ? 16 : 14;
  const size = (selector: string) =>
    buddy(page)
      .locator(selector)
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await size('.composer input')).toBeGreaterThanOrEqual(smallest);
  await buddy(page).locator('.utility .tools .view').click();
  expect(await size('.sheet input')).toBeGreaterThanOrEqual(smallest);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  expect(await size('.mage[part="search"] input')).toBeGreaterThanOrEqual(smallest);
});
