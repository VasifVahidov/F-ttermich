# Part 12 — resumable cooking, real feedback and pantry usage

This part replaces the remaining prototype behavior in the cooking-completion flow.

## Persistent cooking sessions

`CookingSession` records are stored in `cooking_sessions` in SQLite. They contain the current step, timer value, running state, servings and completed step IDs. The timer is reconciled from `lastTickAt` after the app returns from the background or is reopened.

The home and recipe screens detect active sessions and show **Weiterkochen**. Finishing a recipe removes the active session and creates one `HistoryEntry`.

## Real local history and ratings

History entries now store:

- actual start and finish timestamps
- actual duration
- completed steps
- a replaceable 1–5 feedback score without double-counting taste affinity
- a private note
- pantry-adjustment status and ingredient usage
- recipe title and pack snapshots

Saved/cooked screens calculate counts and ratings from local history. No global fake star counts remain.

## Pantry adjustment

After cooking, the user can review deterministic deduction proposals. Only unit-compatible `auto` deductions and fully consumed batches are applied. Ambiguous quantities remain unchanged and are recorded as skipped in the history audit.

## Nutrition

The completion screen uses installed ingredient-knowledge packs and recipe gram/ml amounts. Missing data and unknown piece weights display `—` instead of invented values.

## Backup compatibility

Snapshot schema version is now 7. Older versions 2–6 remain importable. Active cooking sessions are included in new exports.
