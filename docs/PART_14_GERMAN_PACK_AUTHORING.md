# Part 14 — substantial cuisine pack and repeatable pack authoring

Part 14 proves that the download system can carry more than a small demo. It adds
`pack.german-everyday`, a bilingual offline cuisine pack that installs through the
same registry, checksum, SQLite and repository path as every remote pack.

## Pack contents

- 8 original beginner-oriented recipes
- 5 new canonical ingredients
- 3 ingredient-knowledge profiles
- 2 offline tips/articles
- 6 semantic search concepts

The recipes cover potato soup, cheese spätzle, lentil stew, potato pancakes,
apple pancakes, a sauerkraut-potato skillet, cucumber-dill salad and
potato-cheese patties. Every recipe includes German and English text, storage and
reheating guidance, explicit heat/timing where relevant and safety notes for the
steps that involve knives, steam, hot oil or blending.

## Authoring command

Pack counts and checksums are no longer maintained by hand:

```bash
npm run build:packs
npm run check:packs
npm run verify:packs
```

`build:packs` treats omitted optional arrays as empty, derives every relevant
manifest count and writes a canonical SHA-256 checksum for non-bundled packs.
`check:packs` performs the same derivation without writing and fails when a
committed manifest is stale. CI runs both the stale-manifest check and the full
cross-pack verifier.

A single pack can be rebuilt while authoring:

```bash
node scripts/build-packs.mjs src/content/packs/development/german-everyday
```

The existing verifier remains responsible for semantic integrity: dependencies,
unique IDs, localized fields and references to ingredients, recipes, templates,
knowledge, search concepts and barcode products.

## Runtime behavior

The development registry exposes the pack through embedded URLs so it can be
installed while using Expo Go without hosting a server. Replacing those URLs
with HTTPS registry URLs later does not change the app or the pack format.
After installation, the recipes, ingredients, knowledge, tips and search
concepts are loaded from SQLite and remain available offline.
