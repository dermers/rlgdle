import type { BrowserContext, Page } from '@playwright/test';
import { DAY_ONE, DAY_TWO, expect, finish, generateButton, open, roll, savedRolls, shownLetters, skipButton, test } from './support';

/**
 * Counts how often each tab writes the save. Two tabs that both rolled would still end up agreeing,
 * because the later write replaces the earlier one everywhere.
 */
async function countSaves(context: BrowserContext): Promise<(tab: Page) => Promise<number>> {
  await context.addInitScript(() => {
    const write = Storage.prototype.setItem;
    const counter = Object.assign(window, { saves: 0 });
    Storage.prototype.setItem = function (key, value) {
      if (key === 'rlgdle.save') counter.saves += 1;
      write.call(this, key, value);
    };
  });
  return (tab) => tab.evaluate(() => (window as unknown as { saves: number }).saves);
}

test.describe('one roll a day', () => {
  test('refreshing keeps the roll', async ({ page }) => {
    await page.goto('./');
    const letters = await roll(page);
    await page.reload();
    expect(await shownLetters(page)).toBe(letters);
    await expect(generateButton(page)).toHaveCount(0);
    expect(await savedRolls(page)).toMatchObject([{ day: DAY_ONE, letters }]);
  });

  test('a second tab shows the same roll', async ({ page, context }) => {
    const alreadyOpen = await context.newPage();
    await alreadyOpen.goto('./');
    await expect(generateButton(alreadyOpen)).toBeVisible();

    await page.goto('./');
    const letters = await roll(page);
    const openedLater = await context.newPage();
    await openedLater.goto('./');

    for (const tab of [alreadyOpen, openedLater]) {
      expect(await shownLetters(tab)).toBe(letters);
      await expect(generateButton(tab)).toHaveCount(0);
    }
  });

  test('the back button returns to the same roll', async ({ page }) => {
    await page.goto('./');
    const letters = await roll(page);

    await open(page, 'History');
    await page.goBack();
    expect(await shownLetters(page)).toBe(letters);

    await page.goto('about:blank');
    await page.goBack();
    expect(await shownLetters(page)).toBe(letters);
    expect(await savedRolls(page)).toHaveLength(1);
  });

  test("only the host's date counts, not the device clock", async ({ page, host }) => {
    const deviceDay = () => page.evaluate(() => new Date().toISOString().slice(0, 10));
    await page.clock.install({ time: `${DAY_ONE}T12:00:00Z` });
    await page.goto('./');
    const letters = await roll(page);

    for (const day of [DAY_TWO, '2031-03-04']) {
      await page.clock.setSystemTime(`${day}T12:00:00Z`);
      await page.reload();
      expect(await deviceDay()).toBe(day);
      expect(await shownLetters(page)).toBe(letters);
      await expect(generateButton(page)).toHaveCount(0);
    }

    // The device still says yesterday. The host has moved on, and that is enough for a new roll.
    host.setTime(`${DAY_TWO}T12:00:00Z`);
    await page.reload();
    await expect(generateButton(page)).toBeVisible();
    expect(await deviceDay()).toBe('2031-03-04');
  });

  test('double-clicking Generate rolls once', async ({ page, context, host }) => {
    const savesIn = await countSaves(context);
    await page.goto('./');
    await expect(generateButton(page)).toBeVisible();
    const release = host.hold(); // so both clicks land before there is a roll
    await generateButton(page).dblclick();
    release();
    const letters = await finish(page);
    expect(await savedRolls(page)).toMatchObject([{ letters }]);
    expect(await savesIn(page)).toBe(1);
    await page.reload();
    expect(await shownLetters(page)).toBe(letters);
  });

  test('two tabs pressing Generate at once share one roll', async ({ page, context, host }) => {
    const savesIn = await countSaves(context);
    const tabs = [page, await context.newPage()];
    for (const tab of tabs) {
      await tab.goto('./');
      await expect(generateButton(tab)).toBeVisible();
    }
    const release = host.hold();
    await Promise.all(tabs.map((tab) => generateButton(tab).click()));
    for (const tab of tabs) await expect(tab.getByRole('button', { name: 'Rolling' })).toBeVisible();
    release();

    const letters = await Promise.all(tabs.map(finish));
    expect(letters[0]).toBe(letters[1]);
    expect(await savedRolls(page)).toMatchObject([{ letters: letters[0] }]);
    const saves = await Promise.all(tabs.map(savesIn));
    expect(saves.toSorted()).toEqual([0, 1]);
  });

  test('an unreachable host means no roll until it returns', async ({ page, host }) => {
    await page.goto('./');
    host.setReachable(false);
    await generateButton(page).click();
    await expect(page.getByRole('alert')).toHaveText("Can't roll right now. Check your connection and try again.");
    await expect(skipButton(page)).toHaveCount(0);
    expect(await savedRolls(page)).toEqual([]);

    host.setReachable(true);
    const letters = await roll(page);
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(await savedRolls(page)).toMatchObject([{ letters }]);
  });
});
