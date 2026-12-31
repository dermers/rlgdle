# Custom domain and new name: review record

**Date:** 2026-12-31.

## Scope

The branch `custom-domain`: the rename to RLGdl, the move from `/rlgdle/` to `/`, and the redrawn social image. One fresh reviewer took the rename and base path at `dfb359f`. A second fresh reviewer read the whole branch at `8bf2889`, concentrating on the image, the fix for F1, the logo on screen and the release steps.

## Findings

| ID | Severity | Finding | Confirmed | Outcome |
|---|---|---|---|---|
| F1 | Moderate | The README's advice for a copy served from a project path left out four files, so its tests failed and it could not deploy | Yes, in a scratch copy | Fixed. A copy made by following the new text passes every test |
| F2 | Serious | Saved rolls and the theme stay with the old address. Players start with an empty History at rlgdl.com and can roll again on the day of the move | Yes, by simulating the redirect | Comes with any change of address. The owner decides at release |
| F3 | Minor | A tab left open across the move can't roll or save, and blames the connection. Reloading fixes it | Yes, by simulating the redirect | Accepted. Tabs already open can't be changed |
| F4 | Moderate | Rolls made at `http://rlgdl.com` before HTTPS is enforced are lost when it is | Yes, with stubbed pages | Release order: enforce HTTPS as soon as the certificate exists, and announce the address only after that |
| F5 | Moderate | The site is blank between the deployment and setting the domain | Yes | Release order: set the domain as soon as the deployment finishes |
| F6 | Moderate | Until the domain is set on this repository, another GitHub user could claim it, because DNS already points at GitHub. The same is true after an undo | From GitHub's docs and the current settings | Setting the domain closes the gap. The owner can also verify the domain in their account's Pages settings |
| F7 | Moderate | An undo does not bring back everyone: Chromium kept following the old redirect | Yes, by simulation | Written into the plan |
| F8 | Minor | The README said every listed change was needed for the tests to pass | Yes, by reading | Reworded |
| F9 | Moderate | This record had no verdict and overstated the second review | Yes | Fixed here |

## Suggestions

No separate collaborative round. **(call)** The change adds no new screens, copy or mechanics.

- The House Special badge rewards RLG, RNG or DLE. DLE was the end of the old name. Kept, because changing it changes scores and needs a new ruleset version. The owner may want to revisit it.

## Open findings

F2, for the owner. It blocks release until the owner accepts it or asks for a way to carry saves over. F3 to F7 are handled in the release.

## Verdict

The code is ready. Release waits for the owner's decision on F2.

Checks run on the combined branch: types, 579 unit tests, odds, build, and 52 browser tests with 2 skipped because they apply only to phones. The built site has no trace of the old name. The commits after that change documents only.
