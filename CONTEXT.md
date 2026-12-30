# Task routing

Work moves through the stages in order. Each feature gets a topic slug, such as `rlgdle` or `accounts`.

| Task | Start at |
|---|---|
| New feature or a change in behavior | `stages/01-design/CONTEXT.md` |
| Approved design that needs tasks | `stages/02-plan/CONTEXT.md` |
| Planned task, or a small fix with no design question | `stages/03-build/CONTEXT.md` |
| Built work that needs breaking and improving | `stages/04-review/CONTEXT.md` |
| Reviewed work that needs to ship | `stages/05-release/CONTEXT.md` |

A stage is finished when its audit passes and its checkpoint is answered. Its output is the next stage's input. A person can edit any output before the next stage reads it.
