import { expect, test as base, type BrowserContext, type Locator, type Page, type Route } from '@playwright/test';
import type { RollRecord, Save } from '../../src/play';

export { expect };

/** Years away from the device's date, so a test can only pass if the site uses the host's. */
export const DAY_ONE = '2031-03-05';
export const DAY_TWO = '2031-03-06';

/** Stands in for the site's host when a page asks it what time it is. */
export class Host {
  private now = `${DAY_ONE}T12:00:00Z`;
  private reachable = true;
  private held = Promise.resolve();

  async answer(route: Route): Promise<void> {
    await this.held;
    if (!this.reachable) return route.abort('internetdisconnected');
    return route.fulfill({ status: 200, headers: { date: new Date(this.now).toUTCString() } });
  }

  setTime(iso: string): void {
    this.now = iso;
  }

  setReachable(reachable: boolean): void {
    this.reachable = reachable;
  }

  /** Makes every answer wait until the returned function is called. */
  hold(): () => void {
    let release!: () => void;
    this.held = new Promise((resolve) => (release = resolve));
    return release;
  }
}

export const test = base.extend<{ host: Host }>({
  host: [
    async ({ context }, use) => {
      const host = new Host();
      await fakeHost(context, host);
      await use(host);
    },
    { auto: true },
  ],
});

async function fakeHost(context: BrowserContext, host: Host): Promise<void> {
  await context.route(
    ({ pathname }) => pathname === '/rlgdle/',
    (route) => (route.request().method() === 'HEAD' ? host.answer(route) : route.fallback()),
  );
}

export const generateButton = (page: Page): Locator => page.getByRole('button', { name: 'Generate' });
export const skipButton = (page: Page): Locator => page.getByRole('button', { name: 'Skip' });
export const finishedRoll = (page: Page): Locator => page.getByRole('heading', { name: "Today's roll" });

/** Where something is on screen. */
export async function boxOf(locator: Locator) {
  await expect(locator).toBeVisible();
  return (await locator.boundingBox())!;
}

/** Follows a link in the site's own navigation. */
export async function open(page: Page, name: 'Today' | 'Collection' | 'History' | 'About' | 'Settings'): Promise<void> {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
}

/** Presses Generate and skips to the result. Give letters to choose what is rolled. */
export async function roll(page: Page, letters?: string): Promise<string> {
  if (letters) await drawNext(page, letters);
  await generateButton(page).click();
  return finish(page);
}

/** Skips the reveal, if there is one, and returns the letters shown. */
export async function finish(page: Page): Promise<string> {
  await expect(skipButton(page).or(finishedRoll(page))).toBeVisible();
  if (await skipButton(page).isVisible()) await skipButton(page).click();
  return shownLetters(page);
}

/** The finished roll on the Today screen. */
export async function shownLetters(page: Page): Promise<string> {
  await expect(finishedRoll(page)).toBeVisible();
  const label = await page.getByRole('main').getByRole('img', { name: /^[A-Z]( [A-Z]){4}$/ }).getAttribute('aria-label');
  return label!.replaceAll(' ', '');
}

export async function savedRolls(page: Page): Promise<RollRecord[]> {
  const raw = await page.evaluate(() => localStorage.getItem('rlgdle.save'));
  return raw === null ? [] : (JSON.parse(raw) as Save).rolls;
}

/** Fixes the next five random numbers, then goes back to real ones. */
async function drawNext(page: Page, letters: string): Promise<void> {
  await page.evaluate((queue) => {
    const real = crypto.getRandomValues;
    crypto.getRandomValues = (array) => {
      (array as unknown as Uint32Array)[0] = queue.shift()!;
      if (queue.length === 0) crypto.getRandomValues = real;
      return array;
    };
  }, [...letters].map((letter) => letter.charCodeAt(0) - 65));
}

export async function writePoem(page: Page, words: string[]): Promise<void> {
  await page.getByRole('button', { name: 'Write a poem' }).click();
  const editor = page.getByRole('dialog', { name: 'Write a poem' });
  for (const word of words) await editor.getByRole('button', { name: word, exact: true }).click();
  await editor.getByRole('button', { name: 'Save', exact: true }).click(); // "save" can be a poem word
  await expect(editor).toBeHidden();
}
