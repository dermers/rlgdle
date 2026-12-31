# Languages and new badges Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Version 1.1.0 of RLGdl: 25 new badges, words in Spanish, French, Portuguese and German, and a changelog.

**Architecture:** Three small pure modules in `app/src/game/` (best play, look-alike words, language words) are built and tested alone, then joined to `Dictionary`, which every badge rule already receives. Word lists are imported and screened by scripts and shipped inside the existing `dictionary.json`. Odds are rebuilt last.

**Tech Stack:** TypeScript, React, Vite, Vitest, Playwright. No new dependencies.

**Spec:** `stages/01-design/output/languages-and-badges-design.md`. Status: approved.

## Global Constraints

- Never write out a blocked or excluded word, decoded, in code, tests, logs, commits, reports or messages. Refer to file and line, or a count. Lists stay ROT13.
- `game` imports nothing from the DOM, React, `play` or `ui`. No new runtime dependencies.
- No existing badge changes its ID, name, rule, emoji or poem words. Removing newly blocked words from the lists is the only thing that may move its odds.
- Badge names, emoji, rules and groups are exactly those in the design. Each badge has 3 to 6 lowercase poem words. Rules are one or two sentences with curly apostrophes.
- EP is always `round(100 / probability)` from generated odds. Never type odds, and never edit `app/src/generated/` by hand.
- The save schema stays 1. Saved rolls never change.
- The site makes no new network requests. The packed language data adds at most 50 KB compressed.
- Test first, and see it fail. Typed code only; `npm run typecheck` passes after every task.
- Player-facing text follows `_config/voice.md`.
- Agents in worktrees commit to their own branch. The coordinator merges. After a merge that touches `app/src/generated/`, rebuild with `npm run data` instead of resolving by hand.

## Order

| Wave | Tasks | Where |
|---|---|---|
| 1 | 1 changelog, 2 import lists, 4 best play, 5 look-alikes, 6 language words | At the same time, one worktree each. No shared files |
| 2 | 3 screening, 7 self-contained badges | At the same time. 3 needs 2 |
| 3 | 8 joined badges | Needs 3, 4, 5, 6 and 7 |
| 4 | 9 screens and share text | Needs 8 |
| 5 | 10 Crickets, version and final odds | Needs everything |

A reviewer who didn't write it reads each task before it is merged.

## Agents

The owner asked for lighter models where they are enough. About 27 runs.

| Work | Model | Runs |
|---|---|---|
| Task 1 | Haiku. The coordinator reviews it | 1 |
| Tasks 2, 4, 5, 6, 7, 9, 10 | Sonnet | 7 |
| Task 8 | Opus | 1 |
| Task 3, first pass | Sonnet, one per language | 4 |
| Task 3, second pass | Opus, two languages each | 2 |
| Task 3, check of `ordinary.txt` | Sonnet | 1 |
| Task reviews | Sonnet: tasks 2, 4, 5 and 6 together; task 7; tasks 9 and 10. Opus: task 8 | 4 |
| Adversarial review | Opus: slurs in all four languages. Sonnet: odds, saves, screens | 4 |
| Collaborative review | Sonnet: game feel, copy, code clarity | 3 |

The coordinator merges and does the merging step of Task 3.

## Review Focus

1. A roll spells a word in several languages: every language is named and the line fits at 320 px. (Task 9)
2. A roll is both an English and a Spanish word: the headline stays "You spelled …", with no language. (Task 9)
3. Best Play on a roll with repeated letters lights the right number of tiles, leftmost first. (Task 4)
4. A roll saved under ruleset 1 or 2 that would earn a new badge today shows exactly as it did, headline included. (Task 9)
5. An innocent foreign word that turns vulgar without its accents is never named or offered for a poem. (Task 3)

---

### Task 1: Changelog and documents

**Files:** Create `CHANGELOG.md`, `app/tests/game/changelog.test.ts`. Modify `CLAUDE.md`, `README.md`, `_config/engineering.md`, `_config/game-rules.md`, `stages/05-release/CONTEXT.md`.

**Produces:** changelog headings of the form `## [1.0.0] - 2026-12-31`, newest first.

- [ ] **Failing test:** `changelog.test.ts` reads `../../../CHANGELOG.md` and `../../package.json`. Assert: the first `## [x.y.z] - YYYY-MM-DD` heading's version equals `version` in `package.json`; the last heading is `## [1.0.0] - 2026-12-31`; versions strictly descend.
- [ ] Run `npx vitest run tests/game/changelog.test.ts`. Expected: fails, no such file.
- [ ] Write `CHANGELOG.md` in Keep a Changelog style with only the 1.0.0 entry, titled "Initial release". It covers everything up to `774d273`: one roll a day, 193 badges, tiers and exact percentiles, poems, sharing, collection and history, light and dark themes, the move to rlgdl.com, ruleset 2. One line notes that it first went live on the evening of 2026-12-30 at its old address.
- [ ] `stages/05-release/CONTEXT.md`: add a process step before merging, "Add the version to `CHANGELOG.md`, set the same version in `app/package.json`, and tag the released commit", and an audit row, "Changelog | Has an entry for this version, matching `app/package.json`".
- [ ] `_config/engineering.md`: a "Site version" section: minor for new features or badges, patch for fixes, major for a break with old saves. The site version and `RULESET_VERSION` are separate.
- [ ] `_config/game-rules.md`: under Scoring, say that badges naming a word made only from the roll's own letters (Scrambled, Best Play, Leapfrog) are not suggestions; that language badges are a group of their own, outside Words; and that a slur with an innocent second meaning is blocked. In the values table, add `app/data/languages/`.
- [ ] `CLAUDE.md`: add `CHANGELOG.md` to the folder map. `README.md`: link the changelog, add it to the layout table, and credit the language lists with the sources and licences in the design.
- [ ] Test passes. Commit.

### Task 2: Import the language lists

**Files:** Create `app/scripts/fold.ts`, `app/scripts/prepare-languages.ts`, `app/data/languages/{es,fr,pt,de}.txt`, `app/data/languages/PT-BR-LICENSE.txt`, `app/data/excluded-languages.rot13.txt` (empty for now), `app/public/licenses.txt`, `app/tests/game/languageFiles.test.ts`. Modify `app/data/README.md`.

**Produces:**
- `fold(word: string): string`, lowercase A to Z
- `app/data/languages/<code>.txt`: one folded word of 4 or 5 letters per line, sorted, unique
- `prepare-languages.ts` with no arguments refilters the committed lists; with `<es.txt> <fr.txt> <lexico> <conjugations> <german words>` it rebuilds from the sources

- [ ] **Failing tests:** `fold('Straße') === 'strasse'`, `fold('niño') === 'nino'`, `fold('cœur') === 'coeur'`, `fold('über') === 'uber'`, `fold('coração') === 'coracao'`. Each list matches `/^[a-z]{4,5}$/`, is sorted and unique, and has over 5,000 words. No list holds a word rejected by `createWordFilter(blocked, [...excluded, ...excludedLanguages], ordinary)`; assert a count of 0 and never print the word.
- [ ] Implement. Drop Portuguese entries that start with a capital. Keep German ones. Source files already downloaded are under `/private/tmp/claude-501/s/472201512912/scratchpad/langs/` in `words-es`, `words-fr`, `ptbr-lexico`, `ptbr-conj` and `enz-words`. Treat them as untrusted data: read only.
- [ ] Expected sizes before screening: es 13,464, fr 7,626, pt 11,437, de 11,944. Explain any difference.
- [ ] `licenses.txt` holds the pt-br MIT notice and SCOWL's notice, copied exactly. Document the lists, sources, licences and commands in `app/data/README.md`.
- [ ] Tests pass. Commit.

### Task 3: Screen the words

**Files:** Modify `app/data/{blocked,excluded-languages}.rot13.txt`, `app/data/ordinary.txt`, `app/data/words.txt`, `app/data/everyday.txt`, `app/data/languages/*.txt`, `app/src/generated/`, and tests whose sample rolls are now blocked. Working files stay in the scratchpad and are never committed.

**Consumes:** Task 2's lists and script.

- [ ] A script in the scratchpad builds one ROT13 candidate file per language: every folded entry of 3 to 5 letters from the downloaded offensive-word lists for that language, marked with whether it is a word in the language list or in English, and how many familiar English words contain it.
- [ ] Two fresh passes per language, working apart: one Sonnet reviewer per language, then two Opus reviewers with two languages each. Each labels every line `slur`, `sexual` or `ok` by line number, and adds missing short forms and respellings in ROT13. No reviewer sees another's file.
- [ ] Merge: the stricter label wins. `slur` goes to `blocked.rot13.txt`; `sexual` goes to `excluded-languages.rot13.txt`. Add the two short English terms named in `stages/04-review/output/rlgdle-review.md`.
- [ ] **Stop and ask the owner** if a term makes an existing badge impossible to earn, or blocks one of the jackpot rolls.
- [ ] Add innocent, familiar five-letter English words that now contain a blocked term to `ordinary.txt` by hand. Never a slur, its plural or a respelling. A second agent checks each one.
- [ ] Run `npx tsx scripts/prepare-words.ts`, `npx tsx scripts/prepare-languages.ts` and `npm run data`. A word taken out earlier needs a rebuild from the sources, as `app/data/README.md` says.
- [ ] Add a test that a word on the excluded languages list is in none of the four lists. All tests in `guard`, `wordFiles` and `languageFiles` pass.
- [ ] Report counts only: terms added per language, rolls lost, familiar words lost and kept. Commit.

### Task 4: Best play

**Files:** Create `app/src/game/scrabble.ts`, `app/src/game/bestPlay.ts`, `app/tests/game/bestPlay.test.ts`.

**Produces:**
```ts
// scrabble.ts
export const tileValue: (letter: number) => number;
export const wordPoints: (word: string) => number;
// bestPlay.ts
export interface BestPlay { word: string; points: number }
/** `words` run from most to least familiar, which settles ties. */
export function createBestPlays(words: readonly string[]): (letters: readonly number[]) => BestPlay | undefined;
/** Tiles that spell the word, leftmost when a letter repeats, in ascending order. */
export function tilesFor(word: string, letters: readonly number[]): number[];
```

- [ ] **Failing tests**, using the committed lists: ZTIQU gives quiz, 22; HKWAC whack, 17; ARZBE zebra, 16; JKOEB joke, 15; ZIPLX zip, 14; XQJOY joy, 13; BXKDV undefined. The highest over all words is 33. `tilesFor('zip', ZIPLX)` is `[0, 1, 2]`; `tilesFor('joy', JOOYX)` is `[0, 1, 3]`; `tilesFor('puff', FPUFF)` is `[0, 1, 2, 3]`.
- [ ] Implement with a `Map` from sorted letters to the best word, looking up the 26 groups of two or more tiles. It runs 12 million times when odds are built, so allocate nothing per group. `badges/values.ts` is left for Task 8.
- [ ] Tests pass. Commit.

### Task 5: Look-alike words

**Files:** Create `app/src/game/lookalikes.ts`, `app/tests/game/lookalikes.test.ts`.

**Produces:**
```ts
export interface Lookalikes {
  /** Everyday five-letter words on the same phone keys, most common first. Includes the roll itself if it is one. */
  sameNumber(letters: readonly number[]): readonly string[];
  /** Everyday five-letter words reached by moving every letter 1 to 25 steps, wrapping, most common first. */
  shifted(letters: readonly number[]): readonly string[];
}
export function createLookalikes(everyday: readonly string[]): Lookalikes;
/** The typo word if it is a candidate, else the first candidate over one change away, else undefined. */
export function nameApart(candidates: readonly string[], code: number, typoWord: string | undefined): string | undefined;
/** Fewest steps from one to the other, 1 to 13. */
export function shiftSteps(roll: string, word: string): number;
```

- [ ] **Failing tests:** `sameNumber(GDKKN)` contains hello; `shifted(BQQMF)` contains apple; `shifted(QXZJV)` is empty. `shiftSteps('BQQMF', 'apple')` is 1, and wrapping from A back to Z also counts 1. `nameApart` returns the typo word when listed; skips a candidate one change away when it is not the typo word; returns undefined when only such candidates are left.
- [ ] Implement with maps built once. Use `forEachEdit` for "one change away". Phone keys: ABC DEF GHI JKL MNO PQRS TUV WXYZ.
- [ ] Tests pass. Commit.

### Task 6: Language words

**Files:** Create `app/src/game/languages.ts`, `app/tests/game/languages.test.ts`.

**Produces:**
```ts
export const LANGUAGES = ['es', 'fr', 'pt', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];
/** Words grouped by the languages they belong to: { 'es': …, 'es fr': … }. Each value is packed. */
export type LanguageData = Readonly<Record<string, string>>;
export function packLanguages(lists: Readonly<Record<Language, readonly string[]>>): LanguageData;
export interface LanguageWords { has(language: Language, code: number, length: number): boolean }
export function createLanguageWords(data: LanguageData): LanguageWords;
```

- [ ] **Failing tests:** packing then reading gives back exactly the same words for each language, for a small made-up set and for 5,000 seeded random strings; a word in two languages is packed once; `{}` has no words; packing is deterministic whatever the input order.
- [ ] Implement. In a sorted group, each word is one digit (how many letters it shares with the word before) followed by the rest of its letters.
- [ ] Tests pass. Commit.

### Task 7: Badges that need no new data

**Files:** Modify `app/src/game/badges/{themes,keyboard,words,jackpots,wordLists}.ts`, `app/src/generated/`, `app/tests/game/{badgeExamples,odds.test,badges.test}.ts`.

**Produces:** badges `bored-in-math`, `lunch-order`, `old-macdonald` (themes); `snake`, `spilled-qwerty`, `spilled-azerty`, `spilled-colemak`, `spilled-dvorak` (keyboard); `leapfrog` (words); `qwerty`, `azerty`, `colemak`, `dvorak` (jackpots). New badges go at the end of their group.

- [ ] **Failing tests** in `badgeExamples.ts` (earns, then misses): bored-in-math HELLO, BEIGE / HELPO; lunch-order TXLBX, JXBPX / BXLXX; old-macdonald EIEIO / EIEIA; snake TREDS / TREDP; leapfrog CXAXT / CXXAT; qwerty QWERT / QWETR; azerty AZERT / AZETR; colemak QWFPG / QWFGP; dvorak PYFGC / PYFCG; each spilled badge earns its exact string with the last two letters swapped and misses the exact string. If a sample is blocked, choose another.
- [ ] Closed forms in `odds.test.ts`: bored-in-math `9 ** 5`; old-macdonald `3 ** 5`; lunch-order `2 * (26 ** 5 - 3 * 25 ** 5 + 3 * 24 ** 5 - 23 ** 5) - 120`; snake `countByPairs((a, b) => neighborKeys(a).includes(b))`; exact layouts 1; spilled layouts 119.
- [ ] Tiles: lunch-order lights the letters of BLT or PBJ, both if it has both; leapfrog lights 0, 2 and 4 and names its word; the rest light everything.
- [ ] Rules and emoji come from the design. Jackpot rules follow "You rolled PYFGC, the first letters on a Dvorak keyboard."
- [ ] Run `npm run data`, then `npm test`. Commit.

### Task 8: Joined badges

**Files:** Create `app/src/game/badges/languages.ts`. Modify `app/src/game/{dictionary,types,index}.ts`, `app/src/game/badges/{index,values,words,keyboard}.ts`, `app/scripts/dictionary-data.ts`, `app/src/ui/groups.ts`, `app/src/generated/`, and tests in `app/tests/game/`.

**Consumes:** Tasks 3 to 7.

**Produces:** `DictionaryData.languages: LanguageData`; `Dictionary` gains `bestPlay`, `lookalikes` and `languages`; `BadgeGroup` gains `'languages'`, after `'words'`; `game/index.ts` exports `wordPoints` and `shiftSteps`. Badges `best-play` (values), `wrong-number` (keyboard), `secret-decoder` (words), then in `languages`: `por-favor`, `fiesta`, `ooh-la-la`, `magnifique`, `bom-dia`, `maravilha`, `wunderbar`, `sehr-gut`.

- [ ] **Failing tests** in `badgeExamples.ts`: best-play ARZBE, ZTIQU / ZIPLX, XQJOY, BXKDV; wrong-number GDKKN / HELLO, QXZJV; secret-decoder BQQMF / APPLE; por-favor HOLAX, XHOLA / HXOLA; fiesta FUEGO / HOLAX; magnifique FLEUR; maravilha PRAIA; wunderbar BROTX / BRXOT; sehr-gut BLUME, STADT. Choose close misses for the rest.
- [ ] Tests that a roll earning both a four-letter and a five-letter language badge gets both; that the leftmost four-letter word is named; and that all words named by language badges reach the poem bank.
- [ ] Test over 3,000 seeded rolls built from near-words: Typo, Wrong Number and Secret Decoder never name two different words that are both one change from the roll.
- [ ] Real words never earn wrong-number or secret-decoder. Wrong Number may earn the badge and name nothing.
- [ ] `createDictionary` still accepts data without `languages`, as `odds.test.ts` relies on it. `values.ts` uses `scrabble.ts` instead of its own table.
- [ ] Test that the packed languages, gzipped, are under 50 KB, and that `scoreRoll` still averages under 50 ms.
- [ ] Run `npm run data`, then `npm test`. Compare the odds with the design; small moves from screening are expected, others need a reason. Commit.

### Task 9: Screens and share text

**Files:** Modify `app/src/ui/components/BadgeCard.tsx`, `app/src/play/nearestWord.ts`, `app/src/ui/screens/About.tsx`, and tests `app/tests/ui/badgeNotes.test.tsx`, `app/tests/play/{nearestWord,shareText,realGame}.test.ts`, `app/tests/e2e/screens.spec.ts`.

- [ ] **Failing tests** for card notes:

| Badge | Note |
|---|---|
| best-play on ARZBE | Your best play is ZEBRA, for 16 points. |
| wrong-number on GDKKN | On an old phone, that’s HELLO. |
| secret-decoder on BQQMF | Shifted 1 step, it’s APPLE. ("2 steps" when more than one) |
| leapfrog on CXAXT | Every other letter spells CAT. |
| any language badge | You found HOLA. |

- [ ] **Failing tests** for `nearestWord`, placed after `real-word` and before `swapped`: fiesta with fuego gives screen "You spelled FUEGO, in Spanish." and share "Spells a word in Spanish"; two languages join with "and"; three as "Spanish, French and Portuguese". Real Word still wins. A saved record without the new badges gives the same text as before.
- [ ] About: one sentence, "Spanish, French, Portuguese and German words count too. Leave out the accents."
- [ ] Browser test: at 320 px wide, a roll spelling a word in the most languages any roll has shows its headline with no horizontal scrolling. Accessibility checks still pass on every page.
- [ ] Use the `modern-web-guidance` skill before changing markup or CSS. Tests pass. Commit.

### Task 10: Crickets, version and final odds

**Files:** Create `app/src/game/badges/crickets.ts`. Modify `app/src/game/badges/index.ts`, `app/src/game/index.ts`, `app/package.json`, `app/package-lock.json`, `CHANGELOG.md`, `app/src/ui/exampleRolls.ts` if its test needs it, `app/src/generated/`, and tests.

**Produces:** `createCrickets(others: () => readonly BadgeDefinition[]): BadgeDefinition[]`, last in the themes group.

- [ ] **Failing tests:** crickets earns a roll chosen from the new data and misses QUEEN and a roll with only No Vowels besides. For 20,000 seeded rolls, a roll earns Crickets exactly when its only other badges are letters, All Different or Pair. No roll with Crickets has Two Pair or more. BADGES has 218 entries.
- [ ] `RULESET_VERSION` becomes 3. The version becomes 1.1.0 in `package.json` and the lock file.
- [ ] Changelog entry 1.1.0 with the release date: Added (languages, the badges by name, the changelog), Changed (more terms can never be rolled, ruleset 3). It names no blocked word.
- [ ] Run `npm run data`. Test that saves from rulesets 1 and 2 load unchanged.
- [ ] Run every check in `_config/engineering.md`. Independent commands may run together, but browser tests need the build first. Write `stages/03-build/output/languages-and-badges-build-notes.md`. Commit.

## After the build

- **Stage 04:** adversarial reviewers, one area each: slurs in all four languages, odds recounted without the game's code, saves and rerolls, screens and accessibility. Then three collaborative reviewers (game feel, copy, code clarity) who answer each other. Record it in `stages/04-review/output/languages-and-badges-review.md`.
- **Checkpoint:** the owner sees the review record and says ship or hold.
- **Stage 05:** merge, tag `v1.0.0` at `774d273` and `v1.1.0` at the release, deploy, and check the live site.
