# RLGdle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A front-end-only daily game that rolls five random letters, scores them with badges, and lets the player write and share a poem.

**Architecture:** Pure game rules (`src/game`) are shared by the browser and a build script that scores every allowed roll and writes exact odds. Play logic (`src/play`) owns the reroll lock, saves, poems and share text behind two interfaces a server can replace later. React screens (`src/ui`) sit on top.

**Tech Stack:** TypeScript (strict), React 19, Vite, Vitest, Playwright, GitHub Actions, GitHub Pages. Node 24.

**Spec:** `stages/01-design/output/rlgdle-design.md`. Read it with this plan.

## Global Constraints

- One roll per UTC day. The day comes from the host's `Date` header, never the device clock.
- No slur is ever shown, in a result or in any reveal frame. Blocked and excluded lists stay in ROT13 in the repo. Never print decoded entries in code, tests, logs, commits or reports; tests decode them at run time.
- The site never mentions how it works inside: no "browser", "lock", "server", "localStorage" or cheating talk. The one exception is the storage error text in the spec.
- Badge EP is `round(100 / probability)` over allowed rolls. Odds are exact and generated, never typed by hand.
- `src/game` imports nothing from the DOM, React, `src/play` or `src/ui`.
- WCAG 2.2 AA, usable from 320 px wide, reduced motion respected, tier shown in words as well as color.
- Site base path `/rlgdle/`. Hash routes. Fonts are self-hosted; no third-party requests at run time.
- No runtime dependencies except `react`, `react-dom` and `@fontsource*` packages.
- All commands run in `app/`. Agents working in parallel don't commit; the coordinator does.

## Review Focus

1. A tab left open past midnight UTC: the countdown reaches zero, a new roll is offered, and yesterday's poem can no longer be edited. (Task 4, Task 5)
2. Double-clicking Generate, or pressing it in two tabs: exactly one roll is saved and both show it. (Task 3, Task 5)
3. The saved roll is dated later than the host's date: show it and don't roll. (Task 3)
4. The share sheet is cancelled or the clipboard is refused: never claim "Copied". (Task 4, Task 5)
5. Leaving or refreshing during the reveal: the finished result is there on return. (Task 4, Task 5)

## Files

```
app/
  index.html  package.json  tsconfig.json  vite.config.ts  playwright.config.ts
  data/       words.txt  everyday.txt  blocked.rot13.txt  excluded.rot13.txt  SCOWL-COPYRIGHT.txt  README.md
  scripts/    prepare-words.ts   raw lists -> data/*.txt (run by hand, rarely)
              build-odds.ts      data + rules -> src/generated/*.json
              odds-worker.ts
  src/game/   types.ts letters.ts edits.ts keyboard.ts context.ts badges/*.ts score.ts ranking.ts guard.ts dictionary.ts index.ts
  src/play/   types.ts hostClock.ts rollSource.ts saveStore.ts rollToday.ts poem.ts shareText.ts collection.ts countdown.ts index.ts
  src/ui/     App.tsx router.ts screens/*.tsx components/*.tsx reveal/*.ts styles/*.css
  src/generated/  dictionary.json odds.json ranking.json
  tests/      unit tests mirror src/; tests/e2e/ for Playwright
```

---

### Task 1: Scaffold, shared types and word data (coordinator)

**Files:** everything in `app/` root, `app/data/*`, `app/scripts/prepare-words.ts`, `app/src/game/types.ts`, `app/src/play/types.ts`

**Produces:**

```ts
// src/game/types.ts
export type Tier = 'scrap'|'common'|'uncommon'|'rare'|'epic'|'legendary'|'mythic';
export type BadgeGroup = 'words'|'matching'|'order'|'vowels'|'keyboard'|'themes'|'values'|'letters';
export interface EarnedBadge { id: string; ep: number; tiles: number[]; word?: string }
export interface Percentile { side: 'top'|'bottom'; percent: string }   // "0.31", no % sign
export interface ScoredRoll {
  letters: string;            // five uppercase letters
  ep: number; tier: Tier; percentile: Percentile;
  badges: EarnedBadge[];      // highest EP first, ties in catalog order
  words: string[];            // lowercase words found in the roll, longest first, no repeats
  rulesetVersion: number;
}
export interface BadgeInfo { id: string; name: string; emoji: string; group: BadgeGroup; rule: string;
  poemWords: readonly string[]; tier: Tier; ep: number; probability: number }

// src/play/types.ts
export type DayKey = string;  // "2026-12-30", UTC
export interface RollRecord extends ScoredRoll { day: DayKey; poem: string[] }
export interface Save { schema: 1; rolls: RollRecord[] }    // oldest first
export interface HostTime { day: DayKey; nowMs: number }
export interface RollSource { time(): Promise<HostTime>; roll(day: DayKey): Promise<ScoredRoll> }
export interface SaveStore {
  load(): Promise<Save>;
  commitRoll(record: RollRecord): Promise<void>;            // throws PlayError('storage')
  setPoem(day: DayKey, poem: string[]): Promise<void>;
  subscribe(onChange: () => void): () => void;              // changes made in other tabs
  recovered: boolean;                                       // true if an unreadable save was set aside
}
export class PlayError extends Error { constructor(readonly code: 'offline'|'storage') }
```

- [ ] Scaffold with scripts `dev`, `build`, `preview`, `typecheck`, `test`, `test:e2e`, `data`. `npm run build && npm test` passes on an empty shell.
- [ ] `data/words.txt`: ENABLE words of two to five letters plus `shawn`, minus excluded and blocked words.
- [ ] `data/everyday.txt`: lines of `word<TAB>size`, where size is 10, 20 or 35, for words of four to six letters in SCOWL's `english` and `american` lists that are also in ENABLE, plus `shawn<TAB>35`, minus excluded and blocked words and any word containing a blocked term.
- [ ] Commit.

### Task 2: Game rules and exact odds

**Files:** `app/src/game/*`, `app/scripts/build-odds.ts`, `app/scripts/odds-worker.ts`, `app/src/generated/*`, `app/tests/game/*`

**Consumes:** Task 1 types and data files.

**Produces** (from `src/game/index.ts`):

```ts
export const RULESET_VERSION = 1;
export const BADGES: readonly BadgeInfo[];                   // catalog order, odds filled in
export function badgeById(id: string): BadgeInfo | undefined; // undefined for retired IDs
export function scoreRoll(letters: string): ScoredRoll;      // throws on anything but five A-Z letters
export function containsBlocked(letters: string): boolean;   // any length, any case
export function randomLetters(random?: (max: number) => number): string; // five letters, redraws whole roll if blocked
export function secureRandom(max: number): number;           // rejection sampling on crypto.getRandomValues
```

Decisions:
- A badge definition has `test(ctx): boolean`, `tiles(ctx): number[]` and optional `word(ctx): string`. Odds use only `test`, so the browser and the build share one rule. `RollContext` holds letter numbers and precomputed facts. No strings are built inside `test`.
- `edits1(word)` yields all strings one edit away. It is symmetric, so the build marks outward from words and the browser searches outward from the roll. Two edits is `edits1` applied twice.
- Neighboring keys: same row left and right, plus the touching keys in the rows above and below on a standard staggered US layout. A touches Q, W, S, Z.
- Letter badges use the NATO alphabet names. IDs are lowercase with hyphens and never reused.
- `ranking.json` stores, for each distinct displayed label, the lowest EP that shows it, plus the lowest EP for each tier. Percent is rounded **up** to two significant figures with trailing zeros removed, so a displayed "Top 1%" is always Mythic. "Top" is used when the share with equal or higher EP is 50% or less.
- `dictionary.json` holds the word lists. Blocked terms appear only as numbers.
- `build-odds.ts` splits by first letter over worker threads (at most CPU count minus two) and should finish in about a minute. `--check` compares with the committed files and exits 1 on a difference.

Tests, written first:

```ts
expect(ids('QUEEN')).toContain('real-word'); expect(ids('QUEEN')).not.toContain('typo');
expect(badge('SHAWN','real-word')).toBeDefined();
expect(ids('QUEEM')).toContain('typo'); expect(badge('QUEEM','typo').word).toBe('queen');
expect(ids('LEVEL')).toEqual(expect.arrayContaining(['palindrome','two-pair','bookends']));
expect(ids('AAAAA')).toContain('five-of-a-kind'); expect(ids('AAAAA')).not.toContain('four-of-a-kind');
expect(ids('ABABA')).toContain('ping-pong'); expect(ids('ABCDE')).toEqual(expect.arrayContaining(['straight','abcd','abc','even-steps']));
expect(ids('LEVEL')).not.toContain('backwords');
// closer is worth more
expect(ep('real-word')).toBeGreaterThan(ep('typo') + ep('fat-finger') + ep('swapped'));
expect(ep('typo')).toBeGreaterThan(ep('autocorrect'));
// odds: unfiltered closed-form counts, computed with the guard off
expect(rawCount('palindrome')).toBe(17576); expect(rawCount('full-house')).toBe(6500); expect(rawCount('five-of-a-kind')).toBe(26);
```

- [ ] One positive and one near-miss negative test for every badge outside the letters group.
- [ ] For every badge earned by 20,000 seeded random rolls: `tiles` is non-empty, unique and within 0 to 4.
- [ ] Browser-side Typo and Autocorrect agree with the build's marked table on 2,000 seeded rolls.
- [ ] Guard: every decoded blocked term is caught at every position that fits; `randomLetters` with a stubbed random that first spells a blocked roll returns the next roll; no word, everyday word, poem word or badge name contains a blocked term.
- [ ] `npm run data -- --check` passes; EP for each badge equals `Math.round(100 * allowed / count)`.

### Task 3: Roll lock, saves, poem and share text

**Files:** `app/src/play/*`, `app/tests/play/*`

**Consumes:** Task 1 types. From Task 2, only `scoreRoll`, `randomLetters`, `badgeById`. Tests inject fakes, so this can run alongside Task 2.

**Produces** (from `src/play/index.ts`):

```ts
export function createHostRollSource(deps?): RollSource;     // PlayError('offline') if the date can't be read
export function createLocalSaveStore(storage?: Storage): SaveStore;  // key "rlgdle.save", backup "rlgdle.save.unreadable"
export function rollToday(source: RollSource, store: SaveStore): Promise<{ record: RollRecord; fresh: boolean }>;
export function poemBank(record: RollRecord): { words: string[]; linking: readonly string[]; punctuation: readonly string[] };
export const POEM_MAX_WORDS = 12;                            // punctuation doesn't count
export function canAdd(record: RollRecord, poem: string[], token: string): boolean;
export function poemText(poem: string[]): string;            // no space before comma or full stop; " — " for a dash
export function shareText(record: RollRecord): string;
export function collection(save: Save): Map<string, { count: number; firstDay: DayKey }>;
export function isNewBadge(save: Save, record: RollRecord, badgeId: string): boolean;
export function lifetimeEp(save: Save): number;
export function bestRoll(save: Save): RollRecord | undefined;
export function msUntilNextDay(nowMs: number): number;
export function formatCountdown(ms: number): string;         // "5h 08m 58s"
```

Tests, written first:
- [ ] Two `rollToday` calls started together save one roll and return the same letters, with and without `navigator.locks`.
- [ ] A saved roll for today, or for a later day, is returned with `fresh: false`, and `source.roll` is not called.
- [ ] Device clock set a year ahead changes nothing.
- [ ] Failed fetch, missing `Date` header or invalid date: `PlayError('offline')`, nothing saved.
- [ ] `setItem` throws, or the read-back differs: `PlayError('storage')`, and no roll is returned.
- [ ] Unreadable save: raw text kept under the backup key, `recovered` is true. A second bad save never overwrites the first backup.
- [ ] `setPoem` rejects any day other than the latest roll's, more than 12 words, and tokens outside the bank.
- [ ] `shareText` for the spec's QUEEN example matches the spec's layout exactly; without a poem there is no quote line; with three or fewer badges there is no "+N more".
- [ ] Bank words come from each badge's `poemWords`, each badge's `word`, and `record.words`; each copy can be used once, linking words any number of times. Unknown badge IDs are skipped.

### Task 4: Screens

**Files:** `app/src/ui/*`, `app/src/main.tsx`, `app/index.html`, `app/public/*`, `app/tests/ui/*`

**Consumes:** everything exported by Tasks 2 and 3.

- [ ] Hash routes `#/`, `#/collection`, `#/history`, `#/about`, `#/settings`, with the content described in the spec's Screens section. Unknown routes show Today.
- [ ] `revealFrames(letters: string, random): string[][]` in `src/ui/reveal/frames.ts` is pure. Test: over 500 seeded rolls, no frame contains a blocked term, locked letters never change, and the last frame is the roll.
- [ ] Reveal: letters over about six seconds, badges from lowest to highest EP with the total counting up, then tier, percentile, lifetime EP, buttons and countdown. Skip is always available. Reduced motion shows the result at once. A live region announces the final result once.
- [ ] Refresh shows the finished result with no replay.
- [ ] When the countdown reaches zero, ask the source for the time again and offer Generate if the day has changed. Close the poem editor for the old roll.
- [ ] Poem editor: tap to add, remove the last word, clear, save. Used words are disabled. Works by keyboard.
- [ ] Share: `navigator.share` on touch devices, otherwise the clipboard. A cancelled sheet does nothing. A refused clipboard shows the text selected for manual copying.
- [ ] Theme light, dark or system, applied before first paint. Favicon and social preview tags.
- [ ] Typo badges show "Did you mean QUEEN?". The Real Word badge on SHAWN adds "Shawn made RLGdle".

### Task 5: Browser tests, checks and deployment

**Files:** `app/tests/e2e/*`, `app/playwright.config.ts`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`

- [ ] Tests set the host date by intercepting the `HEAD` request.
- [ ] Generate, then refresh, second tab, back button, and a changed device clock: always the same letters.
- [ ] Double-click Generate, and Generate in two tabs at once: one saved roll.
- [ ] Refresh mid-reveal: the finished result.
- [ ] Host unreachable: the spec's message, no roll. After it returns, rolling works.
- [ ] Next day: a new roll is offered, History has two, and the old poem can't be edited.
- [ ] Refused clipboard and cancelled share sheet: no "Copied".
- [ ] No horizontal scrolling at 320 px on any route. `@axe-core/playwright` finds no serious or critical problem on any route, in light and dark.
- [ ] No visible text on any route matches `/localStorage|server|private window|cheat|lock/i`.
- [ ] CI runs typecheck, unit tests, the data check, build and browser tests in parallel jobs. Deploy runs on `main` after they pass.

### Task 6: ICM files and README

**Files:** `CLAUDE.md`, `CONTEXT.md`, `_config/*.md`, `shared/review-protocol.md`, `stages/0[1-5]-*/CONTEXT.md`, `README.md`

- [ ] Follow the spec's Repository section. Every `CONTEXT.md` is under 80 lines, with `## Inputs`, `## Process`, `## Outputs`, and the table headers `| Source | File/Location | Section/Scope | Why |` and `| Artifact | Location | Format |`.
- [ ] `_config` holds `game-rules.md`, `design-system.md`, `voice.md` and `engineering.md`, each under 200 lines. They point to code for exact values instead of copying them.
- [ ] README: what it is, how to run it, how to change badges or word lists, the known limits of the reroll lock, credits and licences.

### Task 7: Review

- [ ] Adversarial reviewers, separately: rerolls and saves; slurs and word lists; odds and scoring; accessibility and phone sizes. Each finding needs steps that reproduce it.
- [ ] Collaborative reviewers: game feel and visual design; copy; code clarity. Each then responds to the others' suggestions.
- [ ] Record findings and decisions in `stages/04-review/output/rlgdle-review.md`. Fix confirmed findings, adding a test first where one is possible, and rerun every check.

### Task 8: Release

- [ ] Play it in a real browser at desktop and phone sizes.
- [ ] Merge `rlgdle-v1` to `main`, push, switch on Pages, and confirm the live site rolls once and keeps the roll after a refresh.
- [ ] Record the result in `stages/05-release/output/rlgdle-release.md`.
