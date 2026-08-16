# Part 11 — Offline shopping list

This part turns the shopping-list idea into real local application state.

## Included

- Persistent SQLite and memory-adapter shopping-list storage.
- Snapshot export/import support through schema version 6.
- Manual rows for food and non-food items.
- Canonical ingredient linking when the text parser recognizes an installed ingredient.
- Recipe-to-list transfer for required ingredients missing from the pantry.
- Substitute awareness: a recipe ingredient is not added when an allowed substitute is already available.
- Duplicate merging by canonical ingredient and normalized unit.
- Quantity aggregation for compatible rows.
- Checked/open state, removal and clear-completed operations.
- Responsive `/shopping` screen that remains usable offline.

## Safety and behavior

The recipe flow does not assume that an ingredient is missing merely because an exact package quantity is unknown. It checks canonical pantry presence and accepted substitutes. The user remains in control of the resulting list and can remove or uncheck any row.

No account, server sync or network request is used. Shopping-list data is local and included in the existing privacy export.
