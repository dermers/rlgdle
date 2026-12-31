import type { Page } from '@playwright/test';
import { boxOf, expect, finishedRoll, rollButton, open, savedRolls, shownLetters, skipButton, test } from './support';

interface Frame {
  letters: string;
  locked: number;
}

test('the whole reveal locks left to right and ends on the saved letters', async ({ page }) => {
  test.slow(); // plays in full, which takes up to 15 seconds
  await page.goto('./');
  const sampling = page.evaluateHandle(() => {
    const frames: Frame[] = [];
    // The spinning tiles are hidden from assistive technology, so there is no role to find them by.
    const sample = () => {
      const tiles = [...document.querySelectorAll<HTMLElement>('.roll-hero .tile')];
      if (tiles.length > 0) {
        const locked = tiles.filter(({ dataset }) => dataset.state === 'locked').length;
        frames.push({ letters: tiles.map(({ textContent }) => textContent).join(''), locked });
      }
      requestAnimationFrame(sample);
    };
    sample();
    return frames;
  });
  await rollButton(page).click();
  await expect(skipButton(page)).toBeVisible();
  const [saved] = await savedRolls(page); // already kept, though the reveal has only begun
  await expect(finishedRoll(page)).toBeVisible({ timeout: 30_000 });
  expect(await shownLetters(page)).toBe(saved!.letters);

  const frames = await (await sampling).evaluate((all) => [...all]);
  // Enough to show the letters spin. The reveal draws about 70, but a slow machine sees only some.
  expect(new Set(frames.map(({ letters }) => letters)).size).toBeGreaterThan(10);
  let locked = 0;
  for (const frame of frames.slice(0, frames.findLastIndex((each) => each.locked > 0) + 1)) {
    expect(frame.letters).toMatch(/^[A-Z]{5}$/);
    expect(frame.locked).toBeGreaterThanOrEqual(locked);
    expect(frame.letters.slice(0, frame.locked)).toBe(saved!.letters.slice(0, frame.locked));
    locked = frame.locked;
  }
  expect(locked).toBe(5);
  expect(frames.at(-1)!.letters).toBe(saved!.letters);
  expect(await savedRolls(page)).toEqual([saved]);
});

const interruptions = {
  Refreshing: (page) => page.reload(),
  'Leaving for another screen': async (page) => {
    await open(page, 'Collection');
    await open(page, 'Today');
  },
} satisfies Record<string, (page: Page) => Promise<unknown>>;

for (const [name, interrupt] of Object.entries(interruptions)) {
  test(`${name} during the reveal goes to the finished result`, async ({ page }) => {
    await page.goto('./');
    await rollButton(page).click();
    await expect(page.locator('.roll-hero [data-state="locked"]').first()).toBeVisible();
    const [saved] = await savedRolls(page);
    await interrupt(page);
    expect(await shownLetters(page)).toBe(saved!.letters);
    await expect(skipButton(page)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Badge breakdown' })).toBeVisible();
    expect(await savedRolls(page)).toEqual([saved]);
  });
}

test('Skip is centered', async ({ page }) => {
  await page.goto('./');
  await rollButton(page).click();
  const { x, width } = await boxOf(skipButton(page));
  const middle = await page.evaluate(() => document.documentElement.clientWidth / 2);
  expect(Math.abs(x + width / 2 - middle)).toBeLessThanOrEqual(1);
});

for (const [width, height] of [[844, 390], [667, 375], [390, 844], [320, 568]] as const) {
  test(`Skip is on screen and can be pressed at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await rollButton(page).click();
    const { y, height: tall } = await boxOf(skipButton(page));
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y + tall).toBeLessThanOrEqual(height);
    // Clicking at the spot itself fails if anything, such as the navigation, lies on top.
    const { x, width: wide } = await boxOf(skipButton(page));
    await page.mouse.click(x + wide / 2, y + tall / 2);
    await expect(finishedRoll(page)).toBeVisible();
  });
}

test('nothing below the buttons moves when the result appears', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await rollButton(page).click();
  await expect(skipButton(page)).toBeVisible();
  const before = await page.locator('.countdown').boundingBox();
  await skipButton(page).click();
  await expect(page.locator('.countdown strong')).toBeVisible();
  await expect.poll(async () => (await page.locator('.countdown').boundingBox())!.y).toBeCloseTo(before!.y, 0);
});
