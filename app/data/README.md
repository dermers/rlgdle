# Word data

| File | What it is |
|---|---|
| `words.txt` | Valid words of two to five letters, from ENABLE (public domain), plus `shawn`, the site's creator |
| `everyday.txt` | Familiar words of four to six letters that typo badges correct to, with their SCOWL size. Smaller sizes are more common |
| `blocked.rot13.txt` | Slurs. A roll containing one can never happen |
| `excluded.rot13.txt` | Words that never count as words, corrections or poem words |
| `SCOWL-COPYRIGHT.txt` | SCOWL's licence notice, which must stay with `everyday.txt` |

The two ROT13 files are encoded so that nobody reads them by accident.

To change a list: edit it, run `npx tsx scripts/prepare-words.ts <enable1.txt> <scowl final folder>`, then `npm run data`.
Raise `RULESET_VERSION` in `src/game` if the site has already been released with the old lists.

Sources: [ENABLE](https://github.com/dolph/dictionary), [SCOWL 2020.12.07](http://wordlist.aspell.net/).
