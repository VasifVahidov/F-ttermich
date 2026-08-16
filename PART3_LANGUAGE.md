# Part 3 — Language consistency

Implemented in this pass:

- Added a persistent compact DE/EN language switch to the shared app shell.
- Switching language immediately persists the manual language choice through AppState.
- Bottom navigation continues to use the active locale.
- Localized the redesigned Pantry screen, including batch-add composer, categories, notices, empty states, ingredient names, and detail prompts.
- Localized Results main flow, matching/filter labels, unresolved-term feedback, semantic-search labels, template cards, and recipe metadata.
- Localized Saved main flow, tabs, search, empty states, stats, relative dates, and recipe metadata.
- Localized Tips main flow, categories, section headings, recipe metadata, and article headings.
- Localized Downloads main flow and pack metadata/actions so the model-download work in Part 4 can build on a bilingual screen.

Validation:

- Pure TypeScript project checks pass.
- Edited TSX files pass TypeScript syntax parsing.
- A full Expo typecheck cannot run in this workspace because node_modules are not present.
