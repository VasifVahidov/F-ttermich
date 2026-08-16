# Part 2 — Pantry UX / Batch Add

Implemented in `app/pantry.tsx`.

- Pantry screen reduced to the page's core job: view pantry, filter it, and add food.
- Removed the large summary cards, non-functional sort control, bottom action grid, and unused search action.
- Added a compact top `Hinzufügen` action.
- Adding opens an inline batch composer on the Pantry page rather than navigating away.
- One input can contain multiple comma/newline-separated ingredients.
- Recognized ingredients are previewed before saving.
- Unknown/ambiguous terms are explicitly shown and are never silently stored.
- All recognized items are saved in one action.
- Items with missing quantity/unit are marked in the pantry list so the user can add details later.
- After batch save, a compact confirmation explains how many entries still need details.
- Keyboard accessory from Part 1 remains active for the batch input.
- Bottom navigation remains fixed through the shared AppBackground shell.

The local parser/catalog is intentionally still the current recognition backend. Local AI/model recognition is a later isolated part so the UX and storage flow can be stabilized first.
