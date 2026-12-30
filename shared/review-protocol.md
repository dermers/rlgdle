# Review protocol

Two kinds of review. Run adversarial first, so that polish is not spent on broken work.

## Adversarial review

The goal is to break the work.

- Use separate, fresh reviewers who did not write it. One area each, for example: rerolls and saves; slurs and word lists; odds and scoring; accessibility and phone sizes.
- Give each reviewer the design and the code, not the author's opinion of it.
- Each finding needs a severity, steps that reproduce it, expected result and actual result.
- Reproduce every finding before fixing it. One that cannot be reproduced is recorded as not confirmed.
- Never write out a blocked or excluded word in a finding. Describe how to produce it instead, such as by list file and line number.

| Severity | Meaning |
|---|---|
| Serious | Breaks an anti-goal or a game rule, loses data, or locks a player out |
| Moderate | Wrong behavior with a way around it |
| Minor | Polish |

## Collaborative review

The goal is to make the work better.

1. Reviewers for game feel and visual design, copy, and code clarity each suggest improvements.
2. Each then reads the others' suggestions and responds: agree, disagree with a reason, or improve.
3. Keep what survives. Note real disagreements.

## Who decides

- The agent running the review accepts or rejects findings and suggestions, and gives a reason for each rejection.
- The owner decides anything that changes the design, a game rule or the look of the game in a large way.
- A reviewer never fixes and approves their own finding.

## Record

Write one file for the review with these sections:

| Section | Holds |
|---|---|
| Scope | What was reviewed, at which commit |
| Findings | ID, severity, steps, confirmed or not, fix or reason |
| Suggestions | Suggestion, responses, decision |
| Open findings | What remains, with severity |
| Verdict | Ready or not, and the checks that were run |

A serious confirmed finding blocks release.
