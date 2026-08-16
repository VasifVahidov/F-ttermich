# Data sources

FütterMich shipping content is either **original** (written by contributors and released under this repo's MIT licence) or **imported from a compatible open source with attribution and licence discipline**. This document is the authoritative list.

## What ships in v0.1.0

| What | Where | Origin | Licence |
|---|---|---|---|
| Ingredient catalog (~80 canonical items, EN/DE names, aliases, plurals, common misspellings) | `src/data/ingredients.ts` | Original | MIT |
| Alltag / Grundlagen recipe pack | `src/data/packs/alltag.ts` | Original, beginner-safe instructions written for this project | MIT |
| Shelf-life estimates per ingredient × storage location | `src/data/ingredients.ts` | Compiled from public food-safety guidance (StillTasty, USDA, BMEL) — the *numbers* aren't copyrightable; the *expression* around them was rewritten. | Facts (public domain), copy MIT |
| Preservation guidance | `src/data/preservation.ts` | Original, informed by BMEL and NDR food-safety publications | MIT |
| Ingredient illustrations | `src/illustrations/ingredients/*.tsx` | Original hand-drawn SVGs | MIT |
| Mascots + wordmark | `src/illustrations/*` | Original | MIT |
| UI icons | `src/illustrations/icons/*.tsx` | Original | MIT |
| Copy / UI strings (EN + DE) | `src/i18n/strings.ts` | Original | MIT |

## Datasets considered and their obligations

### Open Food Facts

- URL: https://world.openfoodfacts.org
- Licence: **ODbL** (Open Database Licence), individual contents CC-BY-SA.
- Obligations: attribution + **share-alike for derived databases**. Any pack that includes OFF-derived data (product names, canonical ingredients, brand aliases) must ship under a licence compatible with those obligations.
- Status in v0.1.0: **not used.** The bundled ingredient catalog is original.
- Planned use: optional downloadable "Open Food Facts product index (DE)" pack for barcode lookup. Licence obligations will be reflected in its `pack.json` and `attribution.json`.

### German BLE / BMEL food-composition data

- Bundesministerium für Ernährung und Landwirtschaft publications (best-before guidance, storage guidance).
- Facts (numeric values, shelf-life ranges) are not copyrightable; the expressive text is. We rewrite in our own words.

### USDA FoodData Central

- Public domain (US government work).
- Available for nutrition data if we ever choose to expose macros. Not shipped in v0.1.0 — no calorie surface yet, on purpose (spec §37: no fake calorie precision).

### Chefkoch, NYT Cooking, BBC Good Food, TheKitchn, Serious Eats

- Hard block. Copyrighted expressive text. Even paraphrasing is legally fraught for large-scale extraction. **No recipe text from these sources is used and never will be.**

### Wikidata / Wikipedia

- Wikidata: CC0 (public domain). Usable for taxonomies (canonical ingredient categorisation, seasonality metadata).
- Wikipedia article text: CC-BY-SA. Not used for recipes; occasionally consulted as a background reference.

### Open Recipe Format / community CC-BY-SA corpora

- Available if we later import third-party recipes. Any such pack must carry its licence in `pack.json.license` and preserve original authorship in `attribution.json`.

## Trademark and cuisine naming

Cuisine labels are used descriptively ("Turkish", "Levantine", "Italian"), not as trademarks. We use `inspiredBy: true` when a dish is our interpretation rather than a canonical named dish, and the UI shows *"Inspired by …"* to make this clear. No brand names are used in a way that might imply endorsement.

## Contributor DCO

Contributions to shipped content must come with a Developer Certificate of Origin sign-off (`Signed-off-by:` line on the commit). See `docs/CONTRIBUTING.md`.
