# Stage 02: Plan

Turn an approved design into tasks that can be built and checked separately.

## Inputs

| Source | File/Location | Section/Scope | Why |
|---|---|---|---|
| Design | `../01-design/output/[topic-slug]-design.md` | All | What to build |
| Engineering rules | `../../_config/engineering.md` | "Boundaries", "Tests", "Ruleset version", "Replacing with a server" | Limits on the tasks |
| Code | `app/src/` | Type files and public exports | Interfaces that already exist |

## Process

1. List the files each task creates or changes.
2. Write the interfaces between tasks as type signatures.
3. State global constraints that bind every task.
4. List the tests for each task, to be written first.
5. List the riskiest behaviors for the reviewers.
6. Mark which tasks can run at the same time. They must not share files.

## Checkpoints

| After Step | Agent Presents | Human Decides |
|---|---|---|
| 6 | The plan | Approve, or delegate the decision |

## Audit

| Check | Pass Condition |
|---|---|
| Coverage | Every goal and anti-goal in the design belongs to a task |
| Interfaces | Each thing a task consumes is produced by another or already exists |
| Parallel safety | Tasks that run together touch different files |
| Verifiable | Each task has a way to show it works |

## Outputs

| Artifact | Location | Format |
|---|---|---|
| Plan | `output/[topic-slug]-plan.md` | Markdown, one section per task with checkboxes |
