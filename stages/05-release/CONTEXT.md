# Stage 05: Release

Put reviewed work on the live site and confirm it works there.

## Inputs

| Source | File/Location | Section/Scope | Why |
|---|---|---|---|
| Review record | `../04-review/output/[topic-slug]-review.md` | "Open findings", "Verdict" | Permission to ship |
| Design | `../01-design/output/[topic-slug]-design.md` | "Release" and the meaning of "done" | Where and how it ships |
| Engineering rules | `../../_config/engineering.md` | "Ruleset version", "Deployment" | Checks before merging |
| Workflows | `.github/workflows/` | CI and deploy | What runs on `main` |

## Process

1. Play the built site at desktop and phone sizes.
2. Confirm the ruleset version is right for this change.
3. Add the version to `CHANGELOG.md` and set the same version in `app/package.json`.
4. Merge to `main` and push.
5. Watch the checks and deployment in GitHub Actions.
6. On the live site, roll once, refresh, and confirm the same roll is shown.
7. Tag the released commit with its version, such as `v1.1.0`, and push the tag.
8. Record what shipped, the commit and what was checked.

Pages needs switching on only once, with GitHub Actions as its source.

## Checkpoints

| After Step | Agent Presents | Human Decides |
|---|---|---|
| 2 | What will ship and any open findings | Ship or hold |

## Audit

| Check | Pass Condition |
|---|---|
| Changelog | Has an entry for this version, matching `app/package.json` |
| Actions | Checks and deployment succeeded |
| Live site | Loads, rolls once and keeps the roll after a refresh |
| Old saves | Earlier rolls in History show as they did before |
| Record | The release note names the commit |

## Outputs

| Artifact | Location | Format |
|---|---|---|
| Release note | `output/[topic-slug]-release.md` | Markdown: date, commit, checks, anything left open |
