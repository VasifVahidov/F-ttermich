# Part 4 — Offline smart search and JSON cooking templates

Part 4 makes the search flow useful even when no exact recipe matches the
entered ingredients. It remains fully compatible with Expo Go and works with no
network connection.

## What changed

### 1. SearchEngine boundary

`src/search/types.ts` defines the stable `SearchEngine` interface. The current
implementation is `BasicSearchEngine`, which is deterministic and runs in plain
TypeScript. A later native ONNX implementation can use the same request and
result types without changing screens or content packs.

### 2. Hybrid offline search

`searchOfflineBasic()` combines:

1. exact ingredient aliases,
2. plural and spelling correction,
3. cooking constraints such as one pot, one pan and quick,
4. direct recipe title/description/cuisine matching,
5. the existing explainable pantry recipe matcher,
6. reviewed cooking templates when no exact recipe fits.

A text-only query such as `warme Suppe` can now find soup recipes without
pretending that the user owns their ingredients. Missing ingredients remain
visible.

### 3. Safe unknown handling

Unknown words are not silently treated as food. For example, `USB Kabel`
remains unresolved and does not produce a generated cooking suggestion.
Cooking-intent words such as `Suppe`, `warm` and `schnell` are handled as search
intent rather than false unknown ingredients.

### 4. JSON cooking templates

The bundled core pack now contains eight reviewed templates:

- flexible pan meal,
- one-pot soup,
- sheet-pan roast,
- rice bowl,
- omelette,
- pasta with flexible sauce,
- salad,
- sandwich filling.

Templates include localized titles, descriptions, keywords, accepted ingredient
categories, required ingredients, tools, timing, reviewed steps and optional
safety text. Placeholder substitution is limited to known local ingredient
records.

The pack manifest now supports `templateCount`, and `contents.json` supports a
`templates` array. Older installed packs without this field are migrated as
`templates: []`.

### 5. Flexible-idea screen

`app/idea/[id].tsx` renders the chosen template with:

- the actual selected pantry/query ingredients,
- time and equipment,
- an explanation of why it fits,
- resolved step text,
- visual cues and warnings,
- a clear label that the idea came from a reviewed template rather than free
  generation.

## Version changes

- `pack.alltag-grundlagen`: `1.0.0` → `1.1.0`
- `pack.turkish-alltag`: `1.0.0` → `1.0.1`

The core version bump causes an existing local installation to be refreshed and
therefore imports the new templates automatically.

## What this is not

This is not the final on-device AI model. It is the reliable fallback that will
remain available when:

- the optional model is not downloaded,
- the device does not support the native runtime,
- model loading fails,
- the user disables smart search.

The future ONNX adapter should improve semantic resolution, not replace this
safe deterministic path.
