import type { Page } from '@playwright/test';
import { boxOf, expect, finishedRoll, generateButton, open, savedRolls, shownLetters, skipButton, test } from './support';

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
  await generateButton(page).click();
  await expect(skipButton(page)).toBeVisible();
  const [saved] = await savedRolls(page); // already kept, though the reveal has only begun
  await expect(finishedRoll(page)).toBeVisible({ timeout: 30_000 });
  expect(await shownLetters(page)).toBe(saved!.letters);

  const frames = await (await sampling).evaluate((all) => [...all]);
  expect(new Set(frames.map(({ letters }) => letters)).size).toBeGreaterThan(30);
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
    await generateButton(page).click();
    await expect(page.locator('.roll-hero [data-state="locked"]').first()).toBeVisible();
    const [saved] = await savedRolls(page);
    await interrupt(page);
    expect(await shownLetters(page)).toBe(saved!.letters);
    await expect(skipButton(page)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Badge breakdown' })).toBeVisible();
    expect(await savedRolls(page)).toEqual([saved]);
  });
}

test('Skip is centered', async ({ page, browserName }) => {
  await page.goto('./');
  await generateButton(page).click();
  const { x, width } = await boxOf(skipButton(page));
  const middle = await page.evaluate(() => document.documentElement.clientWidth / 2);
  test.fail(browserName === 'webkit', 'Skip sits at the left edge in WebKit, because its styles never say where it goes sideways');
  expect(Math.abs(x + width / 2 - middle)).toBeLessThanOrEqual(1);
});
