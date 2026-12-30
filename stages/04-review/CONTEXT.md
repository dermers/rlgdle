# Stage 04: Review

Try to break the work, then try to make it better.

## Inputs

| Source | File/Location | Section/Scope | Why |
|---|---|---|---|
| Protocol | `../../shared/review-protocol.md` | All | How to review and who decides |
| Design | `../01-design/output/[topic-slug]-design.md` | "Anti-goals", "How it gets built and reviewed" | What must not happen |
| Plan | `../02-plan/output/[topic-slug]-plan.md` | "Review Focus" | Riskiest behaviors |
| Build notes | `../03-build/output/[topic-slug]-build-notes.md` | All, if present | Known concerns |
| Code | `app/` | Changes since the last release | What is reviewed |

## Process

1. Run every check and note failures.
2. Run the adversarial review.
3. Reproduce each finding before fixing it.
4. Run the collaborative review.
5. Fix confirmed findings, adding a test first where one is possible.
6. Rerun every check.
7. Record findings, decisions and what is still open.

## Checkpoints

| After Step | Agent Presents | Human Decides |
|---|---|---|
| 4 | Confirmed findings and suggestions | Anything that changes the design |
| 7 | The review record | Whether it is ready to release |

## Audit

| Check | Pass Condition |
|---|---|
| Independence | Reviewers did not write what they review |
| Evidence | Every fixed finding was reproduced |
| Severity | No confirmed serious finding is open |
| Checks | All pass after the last fix |

## Outputs

| Artifact | Location | Format |
|---|---|---|
| Review record | `output/[topic-slug]-review.md` | Markdown, as set out in the protocol |
