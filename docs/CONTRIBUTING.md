# Contributing

Thanks for considering a contribution. The goal is a **useful, quiet, honest** app. Anything that pulls it toward "engagement" or "social" or "AI-powered" will be politely declined.

## Ground rules

- **Every user-facing string ships in EN and DE.** TypeScript refuses to compile otherwise (the German dictionary is checked against `typeof en`).
- **The domain layer stays pure.** No React Native imports under `src/domain/**`. That's why the tests run in 60 ms under Node.
- **Explainability over cleverness.** New matcher signals must produce a `MatchReason`. If we can't explain why the recommender did something, it doesn't ship.
- **No new dependencies without a case.** Minimal deps are a feature. If a library is worth adding, note (1) the size, (2) the maintenance status, (3) why the standard library / existing dep can't do it.
- **Beginner-safe recipe copy.** Every new recipe step needs: heat level (where relevant), approximate duration, a visual cue for "done", and a warning where a knife or hot fat is involved. Read a few examples in `src/data/packs/alltag.ts` first.
- **Licence hygiene.** No recipe text from copyrighted sources. See `docs/DATA_SOURCES.md`.

## Kinds of contribution we especially want

- **Ingredient illustrations.** The registry (`src/illustrations/ingredients/index.tsx`) falls back to a lettered chip for anything undrawn. Add an entry, keep the strokes at ~1.6, aim for slightly wobbly hand-drawn lines, and no colour fills except for the small accent used in mascots.
- **Recipe corrections.** If a step is ambiguous to a first-time cook, that's a bug. PRs welcome. Please include a note about which step you tested.
- **Regional aliases.** Anywhere the parser fails to recognise a valid German synonym or a common misspelling is a real bug. Add the alias to the canonical ingredient in `src/data/ingredients.ts` (aliases are lowercase, no punctuation) and add a test case.
- **Accessibility.** Any control without a meaningful `accessibilityLabel` is a bug.

## What we don't want

- Streaks, points, XP, coins, leaderboards, notifications selling engagement, sharing to social platforms.
- Cloud sync (any form), account systems, remote analytics, remote crash reporting.
- Camera/scanner surfaces that don't actually work yet — omit rather than fake.
- AI marketing language ("AI-powered", "magic", "smart", "personalised journey").
- Health claims. Calorie counts stay honest ("estimated" if shown at all) or are absent.

## Workflow

```bash
git clone https://github.com/<your fork>/fuettermich.git
cd fuettermich
npm install
npm test          # 40 unit tests, all pass on main
npm run typecheck # strict TS across the whole project
```

Branch off `main`, make focused commits, run tests + typecheck locally, open a PR.

## DCO

We use the Developer Certificate of Origin. Sign your commits with `git commit -s` so your commit message ends with `Signed-off-by: Your Name <you@example.com>`. By doing so you assert the DCO 1.1 ([developercertificate.org](https://developercertificate.org)) — that you wrote the change or otherwise have the right to submit it under this project's MIT licence.

## Reviewing your own PR before you push

- `npm test` green
- `npm run typecheck` green
- New user-facing string? Both EN and DE.
- New recipe step? Visual cue and warning present where relevant.
- New matcher rule? Emits a `MatchReason`.
- New dependency? Documented reason in the PR description.

## Code of conduct

See `docs/CODE_OF_CONDUCT.md`. In short: be kind, be direct, be honest, don't be a jerk.
