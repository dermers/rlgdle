# Languages and new badges build notes

Built on the `languages-and-badges` branch on 2026-12-31, from the [plan](../../02-plan/output/languages-and-badges-plan.md).

## Differences from the plan

| Plan | Built | Why |
|---|---|---|
| No existing poem word changes | Six were replaced, in `garden-party`, `comic-book`, `two-pair`, `odd-squad`, `juliett` and `pure-luck` | They contain newly blocked terms, and the game rules forbid that. Saved poems keep theirs |
| Badge lists keep their entries | One entry each removed from clothes, instruments and countries | Same reason. No badge became impossible |
| No poem words given for Crickets | `crickets chirp silence empty yawn` | The design gives only its name, emoji, rule and group |
| `textAt` and `typoWord` in `badges/words.ts` | In `badges/definition.ts` | Other badge files use them |

The design calls Crickets rolls Legendary. That is the roll's tier, by rank. The badge's own tier goes by its odds, so it is Rare.

## Final numbers

| | Before Crickets | 1.1.0 |
|---|---|---|
| Badges | 217 | 218 |
| Allowed rolls | 11,825,041 | 11,825,041 |

- Crickets is on 13,315 rolls (0.1126%), for 88,810 EP.
- No other badge's count moved.
- Screening blocked 186 more terms, which removed 20,112 rolls (0.17%).

## Checks

| Command | What it printed |
|---|---|
| `npm run typecheck` | `tsc --noEmit`, no errors |
| `npm test` | 39 files passed, 712 tests passed |
| `npm run data -- --check` | Scored 11,825,041 rolls, `src/generated is up to date` |
| `npm run build` | Built. Main script 544.12 kB, 205.35 kB compressed, with Vite's warning about chunks over 500 kB |
| `npx playwright test --project=desktop --project=phone` | 56 passed, 2 skipped (the share sheet tests, on desktop) |

CI has not run, because nothing has been pushed.

## Open concerns

The review changed the word lists, odds, two badge names and some text after this was written. See the [review record](../../04-review/output/languages-and-badges-review.md) for the final numbers.

- Agents, not native speakers, sorted the offensive words. The terms they were unsure of are in `../../04-review/references/`.
- Not tried on a real phone, in real Safari or with a real screen reader.
