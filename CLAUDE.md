# RLGdl

A daily letter game. Each player gets one roll of five random letters per UTC day, collects badges for its patterns, writes a short poem from the badge words and shares it. Front-end only: TypeScript, React and Vite, served by GitHub Pages at https://rlgdl.com/.

This repo follows the Interpretable Context Methodology (ICM). Folders are the architecture. Load only what the current task needs.

## Folder map

| Path | Layer | What it holds |
|---|---|---|
| `CLAUDE.md` | 0 | This file: identity, map, naming, routing |
| `CONTEXT.md` | 1 | Which task goes to which stage |
| `CHANGELOG.md` | product | Release history, newest first |
| `_config/` | 3 | Lasting rules: game, design, voice, engineering |
| `shared/` | 3 | Review protocol, used by more than one stage |
| `stages/01-design/` | 2 | What to build and why |
| `stages/02-plan/` | 2 | Tasks, interfaces and tests |
| `stages/03-build/` | 2 | Code |
| `stages/04-review/` | 2 | Adversarial and collaborative review |
| `stages/05-release/` | 2 | Merge, deploy, check the live site |
| `app/` | product | Source, tests, build scripts, data |
| `.github/workflows/` | product | Checks and deployment |

Each stage has `CONTEXT.md`, `references/` (stable material, layer 3) and `output/` (artifacts, layer 4).

## Naming

- Files and folders: lowercase with hyphens. Code files follow the conventions already in `app/`.
- Stage folders: zero-padded number, then name (`01-design`).
- Stage outputs: `[topic-slug]-[artifact-type].md`. One slug per feature, kept through every stage. The first is `rlgdle`.

## Routing

| You want to | Go to |
|---|---|
| Add or change a feature | `CONTEXT.md` |
| Know a game rule | `_config/game-rules.md` |
| Style a screen | `_config/design-system.md` |
| Write words players see | `_config/voice.md` |
| Change code, data or versions | `_config/engineering.md` |
| Review work | `shared/review-protocol.md` |

## Always

- No slur is ever shown. Never write one out, decoded or otherwise. The word lists are ROT13 on purpose.
- The site never explains how it works inside. Docs may.
- References point one way: if A points to B, B does not point back to A.
- Run `npm` commands in `app/`.
