# House badges: release note

**Released:** 2026-12-31, ruleset 2, commit `5aa90cd` on `main`. Live at https://rlgdl.com/.

House Special now also accepts GDL, and pays 148,231 EP instead of 196,731 because it is easier to earn. Name of the Game is a new jackpot for rolling RLGDL. There are 193 badges.

## Checked

| Check | Result |
|---|---|
| GitHub Actions | All checks and the deployment passed on the second attempt. The first failed one browser test, described below |
| Live site, Chromium at 1280x800 and WebKit at 390x844 | Rolled once. A refresh showed the same roll. No errors. The new badge rules are in the live build |
| Old saves | Tested before release, not live: rolls saved under ruleset 1 load unchanged |

The failed test counted the letter combinations seen during the reveal and wanted more than 30. GitHub's machine was slow and saw 22. It now wants more than 10, which still shows that the letters spin.

## Left open

- H1 and H2 in the [review record](../../04-review/output/house-badges-review.md), both minor.
