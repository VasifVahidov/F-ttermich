# Part 8 — Recipe search, detail and cooking flow

This pass reduces the recipe side of FütterMich to the information needed for the current task.

## Results
- Removed the decorative/non-functional filter controls and sort selector.
- Removed the technical semantic-search diagnostics from the primary UI.
- Removed the dead “show me” CTA.
- Search results now emphasize recipe title, time, servings, cookware, pantry coverage and the first missing essential ingredient.
- Pantry coverage now uses the real required-ingredient coverage instead of an extra derived display percentage.
- Unrecognized search terms remain visible without exposing internal model/search-engine details.

## Recipe detail
- Removed the dead overflow button.
- Reduced five metadata columns to total time, servings and difficulty.
- Ingredient area is split into “already have” and “still missing”; optional ingredients are shown only when essentials are complete.
- Start/resume cooking and shopping actions are bilingual.
- Removed the confusing fake step-1 footer from the recipe preview.
- Recipe-detail labels now follow the selected German/English language.

## Cooking mode
- Removed the oversized hero artwork from the active cooking workflow.
- Removed the general ingredient gallery while cooking; it duplicated recipe detail and used valuable screen space.
- Removed soundtrack/fridge suggestion cards while cooking.
- Active cooking now focuses on: recipe + progress, current step, timer, step list, back/next/finish.
- Cooking labels and step-state text are bilingual.
- Screen-awake behavior and persisted timers/sessions are unchanged.

## Completion
- Major finished-screen labels, feedback controls and pantry-adjust dialog now respect German/English.
- Removed the dead “add more ingredients” tile from the completion recap.

## Verification
- Modified TSX files were syntax-transpiled with TypeScript successfully.
- `tsc -p tsconfig.pure.json` passes.
