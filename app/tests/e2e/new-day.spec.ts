import type { Page } from '@playwright/test';
import {
  boxOf,
  DAY_ONE,
  DAY_TWO,
  expect,
  generateButton,
  open,
  roll,
  savedRolls,
  shownLetters,
  skipButton,
  test,
  writePoem,
} from './support';

const OLD_POEM = 'my queen';

test('the next day offers a new roll and closes the old poem', async ({ page, host }) => {
  await page.goto('./');
  await roll(page, 'QUEEN');
  await writePoem(page, ['my', 'queen']);
  await expect(page.getByRole('button', { name: 'Edit your poem' })).toBeVisible();

  host.setTime(`${DAY_TWO}T00:00:01Z`);
  await page.reload();
  await expect(generateButton(page)).toBeVisible();
  await expect(page.getByRole('button', { name: /poem/i })).toHaveCount(0);

  expect(await roll(page, 'LEMON')).toBe('LEMON');
  await expectTwoDays(page);
});

test('a tab left open past midnight offers a new roll and closes the old poem', async ({ page, host }) => {
  await page.clock.install();
  await page.goto('./');
  await roll(page, 'QUEEN');
  await writePoem(page, ['my', 'queen']);
  await expect(page.getByRole('timer')).toHaveText(/^1[12]h \d\dm \d\ds$/);
  await page.getByRole('button', { name: 'Edit your poem' }).click();
  await expect(page.getByRole('dialog', { name: 'Write a poem' })).toBeVisible();

  host.setTime(`${DAY_TWO}T00:00:05Z`);
  await page.clock.fastForward('12:00:05');

  await expect(page.getByText('It’s a new day. Your next roll is ready.')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /poem/i })).toHaveCount(0);

  await roll(page, 'LEMON');
  await expect(page.getByText('It’s a new day.')).toHaveCount(0);
  expect(await shownLetters(page)).toBe('LEMON');
  await expectTwoDays(page);
});

test('the new roll message does not cover Skip', async ({ page, host }) => {
  await page.clock.install({ time: `${DAY_ONE}T12:00:00Z` });
  await page.goto('./');
  await roll(page);
  await expect(page.getByRole('timer')).toBeVisible();

  host.setTime(`${DAY_TWO}T00:00:05Z`);
  await page.clock.pauseAt(`${DAY_TWO}T00:01:00Z`); // stopped, so the message stays up
  await expect(page.getByRole('status')).toHaveText('A new roll is ready');
  await generateButton(page).click();
  await expect(skipButton(page)).toBeVisible();

  const message = await boxOf(page.locator('.toast')); // hidden from assistive technology, so it has no role
  const skip = await boxOf(skipButton(page));
  const overlaps =
    message.x < skip.x + skip.width &&
    skip.x < message.x + message.width &&
    message.y < skip.y + skip.height &&
    skip.y < message.y + message.height;
  test.fail(true, 'Both sit at the same height, and on desktop the message stops Skip being pressed for about three seconds');
  expect(overlaps).toBe(false);
});

/** Both rolls are in History, and writing today's poem leaves yesterday's alone. */
async function expectTwoDays(page: Page) {
  await page.getByRole('button', { name: 'Write a poem' }).click();
  await expect(page.getByRole('dialog').getByText('Tap a word to begin')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await writePoem(page, ['the', 'lemon']);

  await open(page, 'History');
  const past = page.getByRole('main').getByRole('article');
  await expect(past).toHaveCount(2);
  await expect(past.nth(0)).toContainText('Mar 6, 2031');
  await expect(past.nth(0)).toContainText('the lemon');
  await expect(past.nth(1)).toContainText('Mar 5, 2031');
  await expect(past.nth(1)).toContainText(OLD_POEM);
  await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);

  expect(await savedRolls(page)).toMatchObject([
    { day: DAY_ONE, letters: 'QUEEN', poem: ['my', 'queen'] },
    { day: DAY_TWO, letters: 'LEMON', poem: ['the', 'lemon'] },
  ]);
}
