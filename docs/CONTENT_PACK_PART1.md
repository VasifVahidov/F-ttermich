# Content packs — Part 1

This part removes the runtime dependency on hard-coded ingredient and recipe arrays.

## Source of truth

The bundled base pack lives in:

- `src/content/packs/bundled/alltag-grundlagen/manifest.json`
- `src/content/packs/bundled/alltag-grundlagen/contents.json`

`AppState` now loads ingredients and recipes through `ContentRepository`.
The parser receives the active ingredient catalog dynamically, so future downloaded
packs automatically participate in text parsing and recipe matching.

## Validation

Run:

```bash
npm run verify:packs
```

It checks pack/version consistency, counts, duplicate IDs, translated names,
recipe steps, pack ownership and ingredient references.

## Compatibility

`src/data/ingredients.ts` and `src/data/packs/alltag.ts` are now thin adapters over
the JSON pack. They remain only for existing build/data scripts and are no longer
the content source of truth.

## Deliberately not included yet

- SQLite content tables
- remote registry
- downloads and updates
- pack uninstalling
- checksums for remote files

Those belong to Part 2 so this change remains independently testable.
