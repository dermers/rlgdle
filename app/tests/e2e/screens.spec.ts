import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, rollButton, open, roll, test, type Host } from './support';

// These look at finished screens, not at animations.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** One roll of each tier, because each tier has its own colors. Mythic has the longest EP there is. */
const WEEK = {
  Scrap: 'LZVLO',
  Common: 'TKROV',
  Uncommon: 'WAFLE',
  Rare: 'GHKMQ',
  Epic: 'RLZTX',
  Legendary: 'HOSUE',
  Mythic: 'SHAWN',
};

async function openChangelog(page: Page): Promise<void> {
  await open(page, 'About');
  await page.getByRole('main').getByRole('link', { name: 'Changelog' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Changelog' })).toBeFocused();
}

/** Visits every route, before any rolls and after a week of them, and every dialog. */
async function visitEverything(page: Page, host: Host, check: (screen: string) => Promise<void>): Promise<void> {
  const visit = (screen: string) => test.step(screen, () => check(screen));
  const visitOtherRoutes = async (when: string) => {
    for (const route of ['Collection', 'History', 'About', 'Settings'] as const) {
      await open(page, route);
      for (const badges of await page.locator('summary').all()) await badges.click();
      await visit(`${route}, ${when}`);
    }
    await openChangelog(page);
    await visit(`Changelog, ${when}`);
    await open(page, 'Today');
  };

  await page.goto('./');
  await expect(rollButton(page)).toBeVisible();
  await visit('Today, before rolling');
  await visitOtherRoutes('before rolling');

  host.setReachable(false);
  await rollButton(page).click();
  await expect(page.getByRole('alert')).not.toBeEmpty();
  await visit('Today, with the host unreachable');
  host.setReachable(true);

  for (const [i, [tier, letters]] of Object.entries(WEEK).entries()) {
    host.setTime(`2031-03-${10 + i}T12:00:00Z`);
    await page.reload();
    await roll(page, letters);
    const verdict = page.locator('.verdict');
    await expect(verdict, `${letters} should be ${tier}. If the badges changed, pick other letters.`).toContainText(tier);
    await visit(`Today, ${tier}`);
  }

  await page.getByRole('button', { name: 'Write a poem' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'my', exact: true }).click();
  await visit('Poem editor');
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByRole('dialog', { name: 'Share your roll' })).toBeVisible();
  await visit('Share dialog');
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

  await visitOtherRoutes('after a week');
}

test('nothing is cut off or scrolls sideways at 320 px', async ({ page, host }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await visitEverything(page, host, async (screen) => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect.soft(width, `${screen}: page width`).toBeLessThanOrEqual(320);
    expect.soft(await page.evaluate(findCutOffText), `${screen}: text past the edge`).toEqual([]);
  });
});

test('the longest headline about other languages fits at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  // No roll spells a word in more languages than this one does.
  await roll(page, 'MORDE');
  await expect(page.getByText('You spelled MORDE, in Spanish, French, Portuguese and German.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await page.evaluate(findCutOffText)).toEqual([]);
});

/** Media queries see a phone with large text as a narrower screen. */
for (const width of [240, 280, 320]) {
  test(`big badge cards keep their text readable at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('./');
    await roll(page, 'PYFCG');
    const card = page.locator('.badge[data-tier="mythic"]').first();
    const { width: ruleWidth } = (await card.locator('.badge-rule').boundingBox())!;
    expect(ruleWidth).toBeGreaterThan(width / 2);
  });
}

test('a long badge name keeps its distance from its EP at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  await roll(page, 'FLEUR');
  const card = page.locator('.badge', { has: page.getByRole('heading', { name: 'Magnifique' }) });
  const name = (await card.getByRole('heading').boundingBox())!;
  const ep = (await card.locator('.badge-ep').boundingBox())!;
  const apart = ep.x - (name.x + name.width) >= 8 || ep.y >= name.y + name.height;
  expect(apart).toBe(true);
});

test('the about page says which other languages count', async ({ page }) => {
  await page.goto('./#/about');
  await expect(page.getByRole('main')).toContainText(
    'Spanish, French, Portuguese and German words earn badges too. They’re spelled without accents.',
  );
});

/** The page clips its sides, so its own width can't show that something is cut off. Runs in the page. */
function findCutOffText(): string[] {
  const scrollsSideways = (element: Element | null): boolean =>
    element !== null && (/auto|scroll/.test(getComputedStyle(element).overflowX) || scrollsSideways(element.parentElement));
  const root = document.querySelector('dialog[open]') ?? document.body;
  const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const cutOff: string[] = [];
  while (texts.nextNode()) {
    const text = texts.currentNode;
    const parent = text.parentElement!;
    if (!text.textContent?.trim() || parent.closest('.visually-hidden, script, noscript') || scrollsSideways(parent)) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const { left, right, width } = range.getBoundingClientRect();
    if (width > 0 && (left < -0.5 || right > 320.5)) cutOff.push(`${text.textContent} (${left} to ${right})`);
  }
  return cutOff;
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`axe finds no serious problem in ${colorScheme}`, async ({ page, host }) => {
    test.slow(); // about forty scans
    await page.emulateMedia({ colorScheme });
    await visitEverything(page, host, async (screen) => {
      for (const end of ['first', 'last'] as const) {
        await page.evaluate(flattenGradients, end);
        const { violations, passes } = await new AxeBuilder({ page }).analyze();
        await page.evaluate(restoreGradients);
        const serious = violations
          .filter(({ impact }) => impact === 'serious' || impact === 'critical')
          .map(({ id, nodes }) => ({ id, where: nodes.map(({ target, failureSummary }) => `${target}: ${failureSummary}`) }));
        expect.soft(serious, `${screen}, on the ${end} color of each gradient`).toEqual([]);
        expect.soft(passes.map(({ id }) => id), `${screen}: contrast was checked`).toContain('color-contrast');
      }
    });
  });
}

/**
 * axe can't judge text on a gradient, or any text at all while the page has its glow, and it doesn't
 * report either as a problem. So paint each gradient in one of its end colors, and scan both ways.
 * These two run in the page.
 */
function flattenGradients(end: 'first' | 'last'): void {
  const flatColor = (element: Element, pseudo?: string) => {
    const colors = getComputedStyle(element, pseudo).backgroundImage.match(/rgba?\([^)]*\)/g);
    return end === 'first' ? colors?.at(0) : colors?.at(-1);
  };
  const app = document.querySelector<HTMLElement>('.app')!;
  const glow = flatColor(app, '::before')!;
  const flat = [...document.querySelectorAll<HTMLElement>('body *')].map((element) => [element, flatColor(element)] as const);
  for (const [element, color] of [...flat, [app, glow] as const]) {
    if (!color) continue;
    element.style.backgroundImage = 'none';
    element.style.backgroundColor = color;
    element.dataset.flat = '';
  }
  // axe also thinks the page behind an open dialog is in front of it, so hide that page.
  const styles = `.app::before { content: none !important }
    .app:has(dialog[open]) { visibility: hidden }
    dialog[open] { visibility: visible }`;
  document.head.insertAdjacentHTML('beforeend', `<style id="for-axe">${styles}</style>`);
}

function restoreGradients(): void {
  document.querySelector('#for-axe')!.remove();
  for (const element of document.querySelectorAll<HTMLElement>('[data-flat]')) {
    element.style.removeProperty('background-image');
    element.style.removeProperty('background-color');
    delete element.dataset.flat;
  }
}

test('no screen talks about how the site works inside', async ({ page, host }) => {
  await visitEverything(page, host, async (screen) => {
    expect.soft(await page.locator('body').innerText(), screen).not.toMatch(/localStorage|server|private window|cheat|lock/i);
  });
});
