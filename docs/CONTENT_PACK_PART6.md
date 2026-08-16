# Content packs — Part 6: offline semantic vocabulary and model-ready search

Part 6 adds a real downloadable search-content type while keeping the app fully
usable in Expo Go.

## What is installed

`pack.smart-search-starter` contains 33 small bilingual `SearchConcept` records.
They map natural descriptions to canonical local targets:

- ingredient descriptions, for example “weiße Würfel aus Soja” → `tofu`
- dish descriptions, for example “warmes cremiges Frühstück” → `haferbrei`
- flexible cooking styles, for example “alles in einen Topf werfen” → the
  reviewed one-pot soup template
- conversational constraints, for example “kaum Abwasch” → `fewDishes: true`

The pack is downloaded, checksummed, installed into SQLite and used offline via
the same pack lifecycle as cuisine and knowledge packs.

## Safety boundary

Search concepts never generate recipe instructions. They only return canonical
ingredient, recipe, template and constraint identifiers. The deterministic
parser, allergen filters, coverage floor, recipe matcher and reviewed cooking
templates remain authoritative.

Unknown input is still surfaced. Unrelated text such as “USB cable” is not
silently treated as food.

## Search runtime seam

Screens now call `useOfflineSearch()`, which uses the asynchronous
`SearchEngine` contract. It always computes an immediate deterministic fallback
and then asks the registered engine for an enhanced result.

```text
Results / Flexible Idea screens
            ↓
      useOfflineSearch
            ↓
   SearchEngineRegistry
       ├── BasicSearchEngine (Expo Go and mandatory fallback)
       └── future ONNX engine (development/store build)
```

A future native model only needs to implement `SearchEngine` and register itself
at startup. No screen, pack, recipe matcher or safety rule needs to change.

## Parser precision fix

The fuzzy parser previously allowed edit distances broad enough for ordinary
German words such as `ein` and `weiße` to be mistaken for `Ei` and `Reis`.
Fuzzy matching is now disabled below four characters and limited to one edit for
normal-length words. Existing common typos such as `zucini`, `kartofeln`,
`tomatte` and `zwibel` remain supported.

English stove-scale wording such as `scale 1 to 9` is also recognized.

## Next native-model part

The next AI-specific part can add a quantized multilingual embedding model to a
development build. Expo Go will continue using `BasicSearchEngine`; the store
build can register the ONNX-backed engine through `SearchEngineRegistry`.
