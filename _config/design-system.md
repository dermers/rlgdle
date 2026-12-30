# Design system

Principles only. Exact colors, type, spacing and timing are in `app/src/ui/styles/` and `app/src/ui/`.

## Identity

- Letter tiles are the signature. The roll is always shown as tiles.
- Centered layout with a dark, glowing feel. Light, dark and system themes.
- RNGdle inspires the mechanics only. Do not copy its name, logo, wording or artwork.

## Layout

- One column that works from 320 px wide, with no horizontal scrolling.
- The roll, its tier and its EP come first. The badge breakdown follows.

## Color and tiers

- Tiers run Scrap, Common, Uncommon, Rare, Epic, Legendary, Mythic.
- Color never carries meaning alone. Write the tier name too.
- Define colors once as variables and check contrast in both themes.
- Most colors are in `app/src/ui/styles/tokens.css`. To restyle a tier, also check:

| What | Where |
|---|---|
| Tile face, letter and inlay | `styles/tile.css` |
| Light behind the page (`--lamplight`) | `styles/base.css` |
| Outlines and big-tier effects | `styles/badge.css`, `styles/controls.css`, `styles/pages.css` |
| Tier names, and which tiers count as big | `tiers.ts` |
| Page background | `theme.ts` and `app/index.html` |
| Colored squares in share text | `app/src/play/shareText.ts` |

Paths are in `app/src/ui/` unless they say otherwise.

## Motion

- The reveal builds suspense: letters, then badges from lowest to highest EP, then the verdict.
- Skip is always available.
- With reduced motion on, show the result at once.
- No frame may break the game's word rules, including mid-spin.

## Accessibility

- Meet WCAG 2.2 AA.
- Everything works by keyboard, with visible focus.
- Screen readers hear the final result once, not every animation frame.

## Assets

- Fonts are self-hosted. The site makes no third-party requests at run time.
- Support the latest two versions of Chrome, Safari, Firefox and Edge.
