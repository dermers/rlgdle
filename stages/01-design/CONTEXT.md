# Stage 01: Design

Turn a request into a design the owner approves.

## Inputs

| Source | File/Location | Section/Scope | Why |
|---|---|---|---|
| Request | The owner's messages and attachments | All of it | What is wanted |
| Earlier designs | `stages/01-design/output/` | "Non-goals", "Ready for a server later" | What was deferred and what was left open for it |
| Game rules | `../../_config/game-rules.md` | All | Rules a design may not break without saying so |
| Voice | `../../_config/voice.md` | All | What the site may and may not say |
| References | `references/` | Files relevant to the topic | Saved examples and research |

## Process

1. Pick a topic slug.
2. Ask the owner about anything that changes what gets built. One question at a time.
3. Offer two or three approaches with their trade-offs, and recommend one.
4. Write the design: intent, goals, non-goals, anti-goals, behavior, errors, what "done" means.
5. Mark every decision the owner did not make with **(call)**.
6. Fold the owner's notes into the design and record the approval.

## Checkpoints

| After Step | Agent Presents | Human Decides |
|---|---|---|
| 3 | Approaches and a recommendation | Which approach |
| 5 | The written design | Approve, or give notes |

## Audit

| Check | Pass Condition |
|---|---|
| Testable | Each goal and anti-goal can be checked |
| Honest | Every unrequested decision is marked **(call)** |
| Consistent | No conflict with the game rules, or the change is stated |
| Clean | No offensive word is written out |

## Outputs

| Artifact | Location | Format |
|---|---|---|
| Design | `output/[topic-slug]-design.md` | Markdown with status and date at the top |
