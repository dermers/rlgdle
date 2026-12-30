# RLGdle build notes

Built on the `rlgdle-v1` branch on 2026-12-30, from the [plan](../../02-plan/output/rlgdle-plan.md).

## Differences from the plan

| Plan | Built | Why |
|---|---|---|
| About 90 badges | 192 | The owner asked for close to 200. Ideas came from a list of RNGdle's badges. No code or text was taken from it, because it has no license |
| One edit rule for typos | Typo reuses the word from Swapped or Fat Finger | One roll never suggests two words |
| Separate check and deploy workflows | One, `ci.yml` | Deployment can depend directly on the checks |
| Letters first, then badges | Each letter's badge is awarded as it locks | The first six seconds showed "0 EP" and the letter cards were repetitive |
| Button says Generate | Roll | Suits the game better |
| 13 linking words | 22 | Poems like the owner's own need words such as "that" and "be" |

The [design](../../01-design/output/rlgdle-design.md) has been updated to match.

## Things to know

- **The odds are exact.** `npm run data` scores every allowed roll in about 15 seconds. CI fails if the committed numbers are out of date.
- **Blocking a term changes every badge's EP slightly,** because probabilities are measured over allowed rolls.
- **Blocked and excluded are different.** Excluded words are never celebrated or suggested, but can still be rolled. A slur must be on the blocked list.
- **Tests that quote a tier can go stale.** `app/tests/e2e/screens.spec.ts` uses one roll per tier and says so when one no longer fits.
- **Text in media queries follows the browser's font size.** Rules for `width < 19rem` are for phones with much larger text, not for tiny screens.

## Open concerns

- Never tried on a real phone, in real Safari or with a real screen reader. Safari's engine was tested through Playwright.
- In landscape on a phone, badges land below the visible area during the reveal. Skip stays on screen.
- On short phones the badge list moves down once, when the buttons appear.
