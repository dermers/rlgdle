# Languages and new badges review

Review of version 1.1.0, built from the [design](../../01-design/output/languages-and-badges-design.md) and [plan](../../02-plan/output/languages-and-badges-plan.md), following `shared/review-protocol.md`.

## Scope

- Adversarial review at `b8373af`: slurs, odds, saves, screens. Four reviewers, none of whom wrote the code.
- Collaborative review at `17a997a`: game feel, copy, code clarity. Each reviewer answered the other two.
- A fifth reviewer checked the fixes, because their author can't approve them.
- **Agents did all of this, including the slur screening. No native speaker of any of the five languages has checked the lists.** Terms worth a speaker's time are in `../references/languages-and-badges-unsure.rot13.txt`, encoded.

Blocked terms are not written out here.

## Findings

| ID | Severity | Finding | Result |
|---|---|---|---|
| SL1 | **Serious** | 77 slurs, short forms and respellings could still be rolled, 42 of them mainly English. Some were already possible in 1.0.0. The plan screened only the four new languages, so English was never reread | Fixed. A second reviewer read every English word separately. 143 terms added, 0.06% of rolls |
| SL2, SL3 | Moderate, Minor | Lit or dimmed tiles could leave a blocked term standing alone on a card | Fixed. The card lights the whole roll instead |
| SL4 | Minor | Badges named some words for body parts and sexual acts | Fixed. 14 English and 5 other words are no longer named. Ordinary swearing stays, as decided for 1.0.0 |
| SV1 | Moderate | A 1.0.0 tab left open can still roll a term that 1.1.0 blocks | **Accepted.** The old code is out of reach, and it ends when the page is reloaded |
| SV2 | Moderate | An old roll could name a word blocked since | Fixed. The word is hidden. The roll keeps its letters, badges and EP, and the stored save is untouched |
| SV3 | Minor | A replaced poem word repeated a common suggestion | Fixed |
| SC1 | Moderate | Mythic cards collapsed to one letter a line with large text on a small phone. Already in 1.0.0 | Fixed |
| SC2 | Minor | Cards said "Not a word" under a headline naming a foreign word | Fixed: "Not an English word" |
| SC3 | Minor | A long badge name crowded its EP at 320 px | Fixed |
| SC4 | Minor | Words in other languages weren't marked for screen readers | Fixed on cards and in the headline |
| OD1, OD2 | Minor | The Near Miss and Chorus rules left out a condition | Fixed: reworded |
| VE1 | Moderate | A six-letter word blocked since 1.0.0 still showed in a saved poem | Fixed |
| VE2 | Minor | Dimmed letters on both sides of a lit tile could spell a blocked term | Fixed |
| VE3 | Minor | One word kept as an exception is the plural of a rare, dated slur | Fixed: blocked |

Every fixed finding was reproduced first. Fixes to code and layout have tests that failed before the fix.

**What held:** a separate C++ program, written from the rules, counted all 218 badges and got the same numbers as the game, and did so again after the final word lists. 407 saved rolls compared between 1.0.0 and 1.1.0 lost nothing. No way was found to get a second roll. Automated accessibility checks found no violations.

## Rulings on words

- A term is blocked if either English reviewer called it a slur, or if both had doubts.
- 78 terms that only one reviewer doubted stay allowed. They are mostly ordinary words or mild insults.
- An ordinary five-letter word that only contains a blocked term can still be rolled whole. There are 42.

## Suggestions

| ID | Suggestion | Decision |
|---|---|---|
| F1 | Crickets gets the headline "Nothing but crickets." | Accepted by all |
| F2 | Headlines for Secret Decoder and Wrong Number | Accepted, with the copy reviewer's wording for Wrong Number |
| F3 | A word in several languages takes one line of the share text | Accepted by all |
| F4 | A pause before Crickets lands | Accepted by all |
| F5 | A headline for the exact keyboard jackpots | Later. Each turns up once in 12 million rolls |
| F6 | One card for a word in several languages | Later. Code clarity disagreed: each card pays its own EP |
| C1, C3, C5 | Clearer About page, changelog and Bored in Math | Accepted by all |
| C2 | Spilled badges say which keyboard | Accepted. "The first Dvorak keys" became "the first letters on a Dvorak keyboard", because the first keys are punctuation |
| C4 | Near Miss wording | Accepted, in the game feel reviewer's shorter version |
| C6 | Secret Decoder says which way the letters moved | Accepted by all |
| CR1 to CR4 | A test for hidden words, no assertions that break on every release, clearer list steps, tag after deploying | Accepted by all |
| CR5, CR6 | Split one test file; build the language lists from one constant | Later. Players wouldn't notice |

## Owner decisions

- Crickets' badge says Rare, like every badge with its odds. A roll that earns it is Legendary.
- Two names contained a blocked term. Flip Phone became Speed Dial, and players keep it. Leapfrog, never released, became Stepping Stones. The owner has been told and can choose other names.

## Open findings

- SV1, accepted, above.
- No native speaker has checked the word lists.
- Not tried on a real phone, in real Safari or Firefox, or with a real screen reader.
- At more than twice the usual text size on the narrowest phones, long badge names break mid-word.

## Verdict

Ready, once the owner agrees. No serious or moderate finding is open except SV1, which can't be fixed. The reviewer who checked the fixes found nothing more than a changelog line and a missing test, both since dealt with.

| Check | Result |
|---|---|
| Types | Pass |
| Unit tests | 725 passed |
| Odds up to date | Yes, 11,817,784 allowed rolls |
| Independent recount | 218 badges, 0 differences |
| Build | Pass |
| Browser tests | 64 passed, 2 skipped (the share sheet, on desktop) |
| CI | Not run: nothing has been pushed |
