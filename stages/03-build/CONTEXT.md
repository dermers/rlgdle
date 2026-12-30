# Stage 03: Build

Build the planned tasks, tests first.

## Inputs

| Source | File/Location | Section/Scope | Why |
|---|---|---|---|
| Plan | `../02-plan/output/[topic-slug]-plan.md` | "Global Constraints" and your task | What to do |
| Design | `../01-design/output/[topic-slug]-design.md` | The sections your task names | Behavior and wording |
| Engineering rules | `../../_config/engineering.md` | All | Boundaries, tests, versions |
| Design system | `../../_config/design-system.md` | All, for screen work | Look and accessibility |
| Voice | `../../_config/voice.md` | All, for player-facing text | How the site talks |
| Game rules | `../../_config/game-rules.md` | All, for scoring or rolling work | Rules that must hold |

## Process

1. Take one task. Give parallel tasks to separate agents with separate files.
2. Write a failing test, then the code that passes it.
3. Run the checks named in the engineering rules.
4. Have someone who did not write the code read it against the task.
5. Commit after that read. Agents working in parallel do not commit.
6. Record anything that differs from the plan, and why.

## Checkpoints

| After Step | Agent Presents | Human Decides |
|---|---|---|
| 3 | Status, checks run and concerns | Whether a concern changes the plan |

## Audit

| Check | Pass Condition |
|---|---|
| Tests | New behavior has a test that failed first |
| Checks | Typecheck, unit tests, data check, build and browser tests pass |
| Scope | Only the files the task owns changed |
| Constraints | Every global constraint in the plan holds |

## Outputs

| Artifact | Location | Format |
|---|---|---|
| Code and tests | `app/` | Commits on a feature branch |
| Build notes | `output/[topic-slug]-build-notes.md` | Markdown: differences from the plan and open concerns |
