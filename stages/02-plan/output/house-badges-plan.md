# House badges: plan

**Status:** requested by the owner. **Date:** 2026-12-31.

The game is now called RLGdl. Its name is five letters long, so it can be rolled.

There is no separate design file: the request settles what to build. Decisions the owner did not make are marked **(call)**.

## Global Constraints

- House Special keeps RLG, RNG and DLE, and adds GDL. Its ID, name, emoji and poem words do not change.
- A new jackpot is won only by the exact roll RLGDL.
- `RULESET_VERSION` becomes 2, because scores change. Rolls already saved keep their own values, and the save schema stays 1.
- Generated files are built with `npm run data`, never edited by hand.
- No new dependencies. No word list used for valid, blocked or excluded words changes.

## Task 1: Both badges

**Files:** `app/src/game/badges/wordLists.ts`, `finds.ts` and `jackpots.ts`, `app/src/game/index.ts`, `app/src/generated/`, `app/tests/game/`.

- [ ] Tests first, in `app/tests/game/badgeExamples.ts` (catalog order) and wherever else fits: `XXGDL` and `RLGDL` earn House Special; `XGLDX` does not. `RLGDL` earns the new jackpot; `RLGDX` and `LDGLR` do not. Watch them fail.
- [ ] `houseSpecials` becomes `RLG RNG DLE GDL`, and the rule reads "Your roll contains RLG, RNG, DLE or GDL."
- [ ] New jackpot row after Meet the Maker: **(call)**
  - name `Name of the Game`, which makes the ID `name-of-the-game`
  - emoji 📛, or another that suits if 📛 is taken. No two badges share one
  - rule "You rolled RLGDL, the name of the game."
  - poem words `name game title famous marquee`, changed only if a test rejects one
  - word list `gameName`: `RLGDL`
- [ ] `RULESET_VERSION` becomes 2. Run `npm run data`.
- [ ] Update any count or list of badges in `README.md` or `_config/` that is no longer true.
- [ ] Run every check in `_config/engineering.md`.

## Review Focus

- RLGDL is a roll the game allows, and it scores as a jackpot like the other one-roll jackpots.
- Odds and ranking data match the rules, and no unrelated badge's odds moved.
- A save written under ruleset 1 still loads, and its rolls show as they did.
