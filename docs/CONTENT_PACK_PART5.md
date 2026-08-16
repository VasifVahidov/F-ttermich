# Part 5 — Dynamic ingredient knowledge and tips

Part 5 removes another large prototype-only layer. Nutrition cards, storage
advice, season information, rescue guidance, popular tips and knowledge articles
are no longer defined inside screen components. They are installed content.

## New pack payload fields

```ts
interface ContentPackPayload {
  ingredients: Ingredient[];
  recipes: Recipe[];
  templates: CookingTemplate[];
  ingredientKnowledge: IngredientKnowledge[];
  tips: TipContent[];
}
```

The manifest carries matching `ingredientKnowledgeCount` and `tipCount` values.
Older packs remain compatible: the validator normalizes omitted fields to empty
arrays when the manifest count is absent.

## Ingredient knowledge

`IngredientKnowledge` is separate from `Ingredient`. This is deliberate:
canonical ingredient identity, aliases and recipe references remain stable while
an optional knowledge pack can enrich an item with:

- localized tags
- approximate nutrition per 100 g
- localized storage tips and icon keys
- preferred pairings
- regional season months
- conservative rescue advice
- source notes

The repository merges knowledge after all enabled packs are loaded and validates
that every ingredient and pairing reference exists.

## Tips and articles

The Tips screen now reads `TipContent[]` from `AppState`. A tip pack can add cards,
featured banners and longer articles without an application update. Every item
has localized content and an illustration scene key. The new `/tip/[id]` route
renders the installed body offline.

## Dynamic recipe suggestions

“Recipes for you” is no longer `recipes.slice(0, 4)`. It uses the existing
explainable matcher with pantry contents, dietary settings, local taste and
cooking history. No model or network request is required.

## Bundled data in this step

The core pack is now `1.2.0` and includes:

- 7 ingredient knowledge profiles
- 5 tip cards, including one featured tip
- 4 knowledge articles

A downloaded knowledge or tips pack follows exactly the same repository and
SQLite path as the bundled pack.

## Downloadable proof pack

The development registry now exposes `pack.food-knowledge-starter`. Installing it
through the Downloads screen adds four ingredient profiles (`banana`, `cucumber`,
`bread`, `oats`) and two tip/article records. Removing it removes those additions
again, while the bundled knowledge remains available. This exercises the real
registry → checksum → SQLite → repository → UI path rather than a screen-only
mock.
