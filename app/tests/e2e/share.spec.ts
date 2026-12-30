import type { Page } from '@playwright/test';
import { expect, roll, test, writePoem } from './support';

const SHARED = /^RLGdle 🎲 QUEEN\n\n🟥 MYTHIC • Top [\d.]+%\n\n(.+\n){3}\+\d+ more\n\n"my queen"\n\n[\d,]+ EP\nhttps:\/\/dermers\.github\.io\/rlgdle\/$/u;

type Outcome = 'works' | 'refused' | 'cancelled' | 'missing';

/** Replaces the device's share sheet and clipboard, and records what each was given. */
async function setDevice(page: Page, device: { sheet: Outcome; clipboard: Outcome }): Promise<void> {
  await page.addInitScript(({ sheet, clipboard }) => {
    const calls = { sheet: [] as string[], clipboard: [] as string[] };
    const respond = (outcome: string) => {
      if (outcome === 'refused') throw new DOMException('Not allowed', 'NotAllowedError');
      if (outcome === 'cancelled') throw new DOMException('Cancelled', 'AbortError');
    };
    const share = async ({ text }: ShareData) => {
      calls.sheet.push(text!);
      respond(sheet);
    };
    const writeText = async (text: string) => {
      calls.clipboard.push(text);
      respond(clipboard);
    };
    Object.defineProperty(navigator, 'share', { value: sheet === 'missing' ? undefined : share });
    Object.defineProperty(navigator, 'clipboard', { value: clipboard === 'missing' ? undefined : { writeText } });
    Object.assign(window, { calls });
  }, device);
}

const callsTo = (page: Page) =>
  page.evaluate(() => (window as unknown as { calls: Record<'sheet' | 'clipboard', string[]> }).calls);

async function rollAndShare(page: Page): Promise<void> {
  await page.goto('./');
  await roll(page, 'QUEEN');
  await writePoem(page, ['my', 'queen']);
  await expect(page.getByRole('status')).toHaveText('Poem saved');
  await page.getByRole('button', { name: 'Share' }).click();
}

/** Looks once. An assertion that retries would pass as soon as a wrong message faded away. */
async function expectNotCopied(page: Page): Promise<void> {
  expect(await page.getByText(/copied/i).count()).toBe(0);
}

test('sharing copies the text and says so', async ({ page }) => {
  await setDevice(page, { sheet: 'missing', clipboard: 'works' });
  await rollAndShare(page);
  await expect(page.getByRole('status')).toHaveText('Copied. Paste it anywhere.');
  const { clipboard } = await callsTo(page);
  expect(clipboard).toEqual([expect.stringMatching(SHARED)]);
});

test('a refused clipboard shows the text to copy and never says Copied', async ({ page }) => {
  await setDevice(page, { sheet: 'missing', clipboard: 'refused' });
  await rollAndShare(page);
  const dialog = page.getByRole('dialog', { name: 'Share your roll' });
  await expect(dialog.getByRole('textbox')).toHaveValue(SHARED);
  await expectNotCopied(page);
});

for (const outcome of ['works', 'cancelled'] as const) {
  test(`the share sheet never says Copied when it ${outcome === 'works' ? 'works' : 'is cancelled'}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Only touch devices open the share sheet');
    await setDevice(page, { sheet: outcome, clipboard: 'works' });
    await rollAndShare(page);
    await expect.poll(async () => (await callsTo(page)).sheet).toEqual([expect.stringMatching(SHARED)]);
    // The sheet has answered. Give the site two frames to react before checking that it stayed quiet.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await expectNotCopied(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await callsTo(page)).clipboard).toEqual([]);
  });
}
