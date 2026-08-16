# Pack format

FütterMich content — recipes, ingredient extensions, reviewed cooking templates and illustrations — ships as **packs**. The base app bundles one pack (`pack.alltag-grundlagen`). All future content is a pack. There is no distinction between the built-in pack and a downloadable one at the code level; they conform to the same shape.

## Layout on disk

```
<pack-id>/
  pack.json        Manifest (id, version, checksum of contents, licence)
  contents.json    All recipes + ingredient extensions + illustration ids
  LICENSE.txt      Licence for the pack's content
  attribution.json Attribution + source list (Open Food Facts, contributors, etc.)
  ingredients.json Optional; extends the base ingredient catalog
  illustrations/   Optional; SVG illustrations for pack-specific ingredients
```

## Manifest (`pack.json`)

```jsonc
{
  "id": "pack.tuerkisch",
  "title": { "en": "Turkish", "de": "Türkisch" },
  "version": "1.0.0",
  "language": ["de", "en"],
  "recipeCount": 42,
  "ingredientCount": 18,
  "templateCount": 4,
  "ingredientKnowledgeCount": 12,
  "tipCount": 8,
  "searchConceptCount": 30,
  "searchModelCount": 1,
  "approxSizeKb": 140,
  "license": "MIT (original) / OFF-derived aliases: ODbL",
  "attribution": "Open Food Facts, FütterMich contributors",
  "checksum": "sha256:8f2a…",  // over the serialised contents.json
  "bundled": false,
  "dependencies": [
    { "id": "pack.alltag-grundlagen", "minVersion": "1.0.0" }
  ]
}
```

The `checksum` field is `"bundled"` for the built-in pack (there is no download to verify) and `"sha256:<hex>"` for anything else.


## Authoring and checksum workflow

Do not edit manifest counts or download checksums by hand. After changing a
pack payload, run:

```bash
npm run build:packs
npm run check:packs
npm run verify:packs
```

The builder derives counts, treats omitted optional arrays as empty and updates
the checksum for non-bundled packs. The check command is read-only and is run in
CI. The verifier then checks localization, IDs, dependencies and cross-pack
references. A single pack directory may be supplied to `scripts/build-packs.mjs`
while authoring.

## Loader contract

1. **Fetch pack.json.** If the download fails, the current installed pack (if any) is left in place.
2. **Fetch contents.json.** Compute SHA-256 and compare with `pack.json.checksum`. Mismatch → abort. Do not partially install.
3. **Verify dependencies.** All listed dependencies must already be installed at ≥ `minVersion`. Missing → abort with a specific message.
4. **Stage under a versioned directory** (`packs/<id>/<version>/`), atomically rename to `packs/<id>/current`. Failed rename → clean up staging; installed pack untouched.
5. **Update the local `packs` table** (see `src/storage/sqlite.ts`).

Old versions are kept for one revision so a broken update can be rolled back manually.


## Cooking templates

A pack may include a `templates` array. Templates are reviewed fallback cooking
structures, not generated recipes. They declare accepted ingredient categories,
optional required canonical ingredient ids, tools, timing, localized keywords
and localized steps. Step text may use only these placeholders:

- `{main}`
- `{ingredients}`
- `{seasoning}`

The app substitutes only ingredients resolved from installed packs or the local
pantry. Unknown text is never inserted into cooking instructions. Template ids
must be unique across all enabled packs.


## Ingredient knowledge

A pack may include an `ingredientKnowledge` array. Knowledge records enrich a
canonical ingredient without changing its parser identity. They can provide:

- localized tags
- approximate nutrition per 100 g
- localized storage advice
- ingredient pairings
- a regional season calendar
- conservative rescue / use-soon advice
- a localized source note

The record references `ingredientId`; the ingredient itself may come from the
same pack or a declared dependency. References are validated only after all
enabled packs are merged. An `ingredient-knowledge` pack may extend an existing
knowledge record. Cuisine packs may add knowledge for their own new ingredients
but may not silently replace existing records.

## Tips and articles

The `tips` array contains JSON-driven content for the Tips screen. Each record is
either `kind: "tip"` or `kind: "article"`, has localized title and summary, a
category, a scene key used by the bundled illustration registry, and optional
localized body paragraphs. `featured: true` selects the current banner. Tip ids
must be unique across enabled packs. Downloaded tip packs therefore appear in
the UI immediately and remain available offline after installation.

## Semantic search concepts

A `semantic-search` pack may include a `searchConcepts` array. Each record has
bilingual labels and example phrases plus one or more canonical targets:

- `ingredientIds`
- `recipeIds`
- `templateIds`
- a partial `constraints` object

Concepts do not contain generated instructions. All referenced ids must resolve
after enabled packs and dependencies are merged. Concept ids are unique across
enabled packs. A per-concept `minimumScore` can make broad phrases stricter.

This lightweight format works in Expo Go. A local model resolves a phrase to
the same concept targets, so the model remains an optional quality layer instead
of a separate application architecture.

## Quantized micro search models

A `semantic-search` pack may also include a `searchModels` array. Version 1 uses
`kind: "hashed-linear-v1"` and contains:

- a versioned hashed feature space
- class labels that reference `searchConcepts` ids
- flattened class-major int8 weights
- one floating-point dequantization scale
- one bias value per label
- an explicit unknown/out-of-domain label
- an acceptance confidence threshold

The validator checks dimensions, int8 ranges, unique labels and concept
references before installation. The model may only produce canonical concept
ids; it cannot inject ingredients, recipe ids or instructions that are not in
the validated content catalog.

## Ingredient extensions

A pack may extend the base ingredient catalog with new canonical items (regional cuisine-specific ingredients: `sumac`, `pul-biber`, `taro`, …). Extension records use the same `Ingredient` shape (`src/domain/types.ts`). Duplicate canonical ids are rejected at install time.

## Recipe conventions

- All strings are localised (`Record<Lang, string>`). Missing translations refuse to install.
- `steps` must include, for beginner safety: heat where applicable, approximate duration, a visual cue, and a warning when the step involves knife or heat risk. See `src/data/packs/alltag.ts` for the reference examples.
- Cuisine labels should be meaningful. Use `inspiredBy: true` when the dish is not a canonical member of a named cuisine — the UI shows *"Inspired by …"* instead of the plain cuisine label.

## Licence hygiene

- **All recipe expressive text must be original or under a compatible open licence.** Chefkoch, NYT Cooking, TheKitchn, BBC Good Food and comparable copyrighted sources are hard blocks. Verify before contributing.
- **Ingredient alias / product-name data from Open Food Facts is ODbL.** OFF-derived aliases stay in a separate `attribution.json` entry and the pack's `license` field must reflect the ODbL share-alike obligation for the derived subset.
- **Illustrations are original.** No emoji-substitute icons from third-party icon packs unless the licence explicitly permits redistribution (many "free" icon packs don't).

## Planned packs

Listed in `src/data/packs/manifest.ts::PLANNED_PACKS`. Each entry shows in the Packs screen with a **Planned** badge — no fake download button.

## Version discipline

- **Semantic versioning.** A breaking change to the recipe or ingredient schema bumps the major.
- **Never** ship a pack whose schema version exceeds the app's supported range without also bumping the app's major.
- The bundled base pack version is included in every export snapshot; imports refuse to load if the recorded pack version is newer than the installed app supports.
