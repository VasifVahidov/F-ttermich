# Part 7 — Minimal UI and entry-flow cleanup

This pass removes demo-era clutter and makes the main food-entry paths easier to understand.

## Changes

- Home no longer shows a dead microphone control.
- The redundant “Type” action card was removed because the main input is already the typing action.
- Home photo now opens the real multi-food camera scanner instead of a “not built yet” alert.
- Home quick actions are now only Barcode and Photo.
- The dedicated Add screen was rebuilt around one primary batch text field, Photo, and Barcode.
- Less common List and Manual flows remain available in one compact secondary section.
- Recent-items, input-history, demo-tip, and explanatory cards were removed from the Add screen.
- The rebuilt Add screen follows the active English/German language.
- Pantry quantity/expiry row labels now follow the active language instead of falling back to German.
- Active-cooking controls on Home now follow the active language.
- Existing sticky bottom navigation and keyboard-dismiss behavior remain intact.

The goal is that each screen answers one question: Home finds food ideas, Pantry shows what you own, and Add gets food into Pantry with the least possible friction.
