# Part 9 — Functional audit

This pass deliberately adds no major product feature. It audits the existing user flows for controls that look interactive but do nothing, navigation that assumes a history stack, demo-only production UI, language leaks, startup races, and native-package mismatches.

## Fixed

- Removed every `Pressable` in `app/` that had no `onPress` handler. The Saved filter/more affordances and the Tips bookmark were especially misleading.
- Removed the non-functional ingredient-detail bookmark, nutrition-details control, pairing pressables, rescue CTA, note CTA and history CTA instead of pretending those features exist.
- Removed the visible barcode demo-code shortcut and demo wording from the production scanner.
- Added safe fallback destinations to back buttons that could be reached by deep link or a replaced route.
- Completed DE/EN handling in barcode scan/review, pantry review, manual entry, the detailed pantry draft editor and the ingredient picker.
- Photo review no longer navigates away to Add while detections are unsaved. Save the reviewed batch first, then add anything else from Pantry.
- Photo recognition waits for the app state/content repository to finish loading before matching detections to catalog ingredients. This avoids a cold-start race that could incorrectly make every detection a custom ingredient.
- Added the missing direct `expo-keep-awake` dependency used by Cook mode.
- Added `expo-dev-client` because the local llama runtime cannot run in Expo Go and the EAS development profile is configured as a development client.
- Updated the README so setup no longer tells developers to use an Expo-Go-style workflow after adding custom native AI.

## Verification

- Parsed/transpiled all TypeScript/TSX files under `app/` and `src/` with TypeScript: 136 files, 0 syntax-error files.
- `tsc -p tsconfig.pure.json --noEmit` passes.
- Static route audit found no unresolved literal `router.push` / `router.replace` destinations.
- AST audit found 0 `Pressable` controls without `onPress` in `app/`.
- External-import audit found 0 imported packages missing from `package.json`.

A complete native iOS/Android compile still requires `npm install` and an EAS/local native build because this source archive intentionally does not contain `node_modules`.
