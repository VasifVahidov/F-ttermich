# Part 8 — real pantry intake workflow

Part 8 replaces the static add-ingredient prototype with an offline, review-first
workflow that writes real pantry batches.

## User flow

1. The user types one or more ingredients, selects one from the installed
   catalog, or opens the detailed manual form.
2. `parsePantryIntake()` resolves canonical ingredient ids and preserves
   quantities and units.
3. A review screen displays every proposed batch. The user can change quantity,
   unit, storage location, purchase date, MHD, use-by date and notes.
4. Only the final confirmation creates `PantryBatch` records.
5. The original input is stored in a small local history table for quick reuse.

## Supported quantity examples

- `2 Karotten`
- `500 g Reis`
- `Milch 1 Liter`
- `Milch, 0,5 Liter`
- `eine halbe Zwiebel`
- `1/4 Gurke`

Repeated compatible quantities are merged (`2 Karotten und 3 Möhren` becomes
5 carrots). Unknown terms remain visible in review and are never silently mapped
to another food.

## Dynamic catalog

The list and manual screens read from `AppState.ingredients`. Consequently,
ingredients added by an installed cuisine pack appear immediately without UI
changes or another app release.

## Persistence

`StorageAdapter` now exposes:

- `listPantryInputHistory()`
- `addPantryInputHistory()`
- `clearPantryInputHistory()`

SQLite schema version 3 adds `pantry_input_history`. Snapshot imports from schema
version 2 remain supported and simply begin with an empty intake history.

## Still intentionally deferred

Camera capture, barcode lookup and real photo classification remain the next
separate part. The current photo-review route is not used as evidence that a
product was actually recognised.
