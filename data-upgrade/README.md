# FütterMich data upgrade

This folder holds everything needed to enrich the shipped ingredient catalog
with material from three open sources — plus one curated aliases file that
you can drop in **today, offline, no download needed**.

```
data-upgrade/
├── README.md              ← this file
├── data/
│   ├── aliases.curated.json     Hand-curated EN/DE aliases for all 58 ingredients
│   └── bls-mapping.json         SBLS food code → canonical id map (extendable)
├── scripts/
│   ├── merge-aliases.ts         Applies curated aliases to src/data/ingredients.ts
│   ├── build-wikidata-aliases.ts   Live SPARQL query → aliases.wikidata.json
│   ├── build-bls-pack.ts        BLS 4.0 CSV → pack.bls-nutrition-de/
│   └── build-off-pack.ts        Open Food Facts Parquet → pack.off-products-de/
├── downloads/                   You put the raw source files here
└── packs/                       The scripts write finished packs here
```

## 1. Drop-in aliases (do this first, no download needed)

The parser suddenly recognises Erdäpfel, Bolle, Peterle, Paradeiser, Type 405,
Weißwurstsenf, Pul Biber, EVOO — plus dozens more regional and colloquial forms.
This ships in `aliases.curated.json` and does not need any external service.

```bash
# Dry-run: shows what would change, no files touched
npx tsx data-upgrade/scripts/merge-aliases.ts

# Apply for real (rewrites src/data/ingredients.ts)
npx tsx data-upgrade/scripts/merge-aliases.ts --write

# Verify nothing broke
npm run typecheck && npm test && npm run verify:packs
```

Expected impact from the reference run:
- 56/58 ingredients touched
- 182 new German aliases
- 116 new English aliases
- All 40 tests still pass, TypeScript still clean

## 2. Wikidata aliases (~2 minutes, no licence obligations)

Wikidata is CC0 — attribution is polite, not required. This script hits the
SPARQL endpoint once per ingredient (about 58 requests, throttled to 120ms).

```bash
# First, open scripts/build-wikidata-aliases.ts and set the User-Agent to
# your GitHub URL (Wikidata's TOS asks for a contactable UA).
npx tsx data-upgrade/scripts/build-wikidata-aliases.ts
# → data-upgrade/data/aliases.wikidata.json

# Or merge with the curated file in one shot:
npx tsx data-upgrade/scripts/build-wikidata-aliases.ts --merge
```

The resulting `aliases.wikidata.json` has the same shape as `aliases.curated.json`,
so you can `cp` it over the curated one (or point `merge-aliases.ts` at the
merged file) and rerun the merge.

**Expected quality:** Wikidata's food coverage is uneven. You will get gold
for common things (Kartoffel, Tomate, Zwiebel) and mixed results for compound
ingredients (canned-tomatoes, stock-cube, oat-milk). Curated + Wikidata > either alone.

## 3. BLS 4.0 nutrition pack (~5 minutes + a download)

The **Bundeslebensmittelschlüssel** went CC BY 4.0 on 16 December 2025 — this
is Germany's official nutrient database, 7,140 foods, and it's free.

```bash
# Manual step: visit https://blsdb.de/download, accept the terms,
# save the CSV to data-upgrade/downloads/BLS_4.0.csv

# Then:
npx tsx data-upgrade/scripts/build-bls-pack.ts
# → data-upgrade/packs/bls-nutrition-de/{pack.json, contents.json,
#                                       LICENSE.txt, attribution.json}
```

The script prints every BLS row that didn't map to a canonical ingredient —
extend `data/bls-mapping.json` with the codes you want and rerun. Coverage
target: at least the 58 ingredients in the base catalog.

**Attribution obligation:** CC BY 4.0 requires crediting Max Rubner-Institut.
`LICENSE.txt` and `attribution.json` are written automatically — the Packs
screen in-app needs to surface `attribution.json` to a user-visible "Sources
& licenses" link before this pack ships.

## 4. Open Food Facts product pack (~30 minutes + a big download)

OFF has 4M+ scanned products. This is what powers a real barcode scanner.

```bash
# One-off: install the Parquet reader for the extractor
npm i --no-save @dsnp/parquetjs

# Download the food subset (~2 GB compressed):
curl -L -o data-upgrade/downloads/off-food.parquet \
  https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet

# Extract the DE subset:
npx tsx data-upgrade/scripts/build-off-pack.ts
# → data-upgrade/packs/off-products-de/…
```

**Licence obligation is real here.** ODbL is share-alike. If someone downloads
`off-products-de` from your registry and modifies it, they can redistribute —
but only under ODbL. Do not silently re-licence. The generated `LICENSE.txt`
spells this out; keep it verbatim.

Realistic expectation: a filtered DE subset lands around 50–100 MB. Ship it
gzipped in the download registry, verify SHA-256 client-side (the pack format
already supports this — see `docs/PACK_FORMAT.md`).

## Licence summary

| Source | Licence | Obligation |
|---|---|---|
| `aliases.curated.json` | MIT | none |
| Wikidata aliases | CC0 | none (attribution polite) |
| BLS 4.0 nutrition | CC BY 4.0 | attribution to Max Rubner-Institut |
| Open Food Facts products | ODbL 1.0 + DbCL 1.0 | attribution + share-alike |

## What's still missing

- **Recipes.** No open recipe corpus is worth using yet — Chefkoch/NYT/BBC are
  copyrighted, the old CC-BY OpenRecipes dataset is stale and low quality.
  Write recipes or accept DCO-signed community PRs. This is content, not data.
- **Ingredient illustrations for the 46 items on lettered-chip fallback.**
  See `src/illustrations/ingredients/index.tsx` — each SVG is ~30 lines. Any
  contributor can drop one in without touching anything else.
- **Signed downloads.** Right now the pack format verifies integrity (SHA-256)
  but not authenticity. When you host a real download registry, sign the
  manifests with a project key.
