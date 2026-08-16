# Architecture

## Shape of the codebase

```
UI (Expo Router)
   ├── Design tokens · primitive components (RN + react-native-svg)
   └── AppState provider  ← single small context; no external state library

Domain (pure TypeScript · no React Native imports · tested under Node)
   ├── parsing         Natural-language ingredient + constraint parser (EN/DE)
   ├── matching        Deterministic recipe scoring, explainable
   ├── expiry          MHD vs Verbrauchsdatum semantics; shelf-life estimates
   ├── pantry          Deduction proposals (never silent)
   ├── shopping        Missing-recipe transfer, duplicate merging and list state
   ├── taste           Bounded local preference learning
   └── heat            Normalised heat → user's stove scale

Storage adapter (interface in src/storage/adapter.ts)
   ├── SqliteAdapter   iOS + Android + web (expo-sqlite; WASM on web)
   └── MemoryAdapter   Tests, SSR, unsupported browsers

Data (bundled with the app)
   ├── Ingredient catalog (~80 canonical items, EN/DE aliases + plurals + typos)
   └── Recipe pack (Alltag / Grundlagen — original beginner-safe recipes)

i18n
   ├── EN dictionary (source of truth, `Strings = typeof en`)
   ├── DE dictionary (structurally checked against EN at compile time)
   └── Resolver (stored preference → optional device locale → English)
```

## Principles

1. **Domain is pure.** No RN import ever crosses into `src/domain/*`. That's why Jest / Vitest can run the entire recipe matcher and expiry engine under Node in 60 ms.
2. **Screens are thin.** They compose primitives, call one hook (`useAppState`), and delegate all decisions to the domain layer. There is no business logic in a component file.
3. **Explainability over cleverness.** The matcher returns *reasons*, not just a score. If we cannot explain why a recipe was recommended, we don't recommend it.
4. **Deterministic first, optional model later.** The base app never depends on a large model. Parser, matcher, expiry — all deterministic. The optional local-LLM pack is a strict superset that improves free-form chat; when it's missing, the app is still useful.
5. **Storage is behind an interface.** The screens never touch `expo-sqlite`. Test doubles are trivial (`MemoryAdapter`). A future OPFS/WASM store or a native watch companion swaps in behind the same interface.
6. **Every pack is versioned and checksummed.** The pack format (`docs/PACK_FORMAT.md`) is real code, not a promise. Even the bundled base pack conforms to it, so nothing special-cases "the built-in pack".

## Data flow: a single user query

1. User types in Home. Text goes to `parseInput` (pure).
2. Router pushes `/results?q=…`; the Results screen re-parses (idempotent) and asks the matcher for scored recipes.
3. The matcher needs `availableIds`, `urgency`, `constraints`, `settings`, `taste`, `history`. All come from `useAppState`.
4. `urgency` is computed by `urgencyByIngredient(pantry, …, todayIso)` — a pure function that consults each batch's date, storage location and shelf-life profile.
5. The matcher runs a hard-filter pass (allergen, diet, oven, coverage floor) then scores what survives with explicit reasons. Nothing that fails the coverage floor is padded into the list.
6. Results render as `RecipeCard`s; tapping one navigates to detail, which re-runs a single-recipe match to compute the "Why does this fit?" reasons the user sees.

## Cook mode & pantry deduction

Cook mode never silently mutates the pantry (spec §9). On the last step, three modal steps in order:

1. *Did you cook this?* — if no, nothing changes.
2. *How was it?* — feeds `applyRating(...)`, which nudges the taste profile within `[-3, 3]`.
3. *Adjust the pantry for what you used?* — proposes deductions from `proposeDeductions(...)`, sorted by use-first (oldest-expiry first). Modes are `auto` (units align — subtract), `remove` (batch depleted — remove), or `ask` (units don't align, or no `amountPerServing` on file — leave the decision to the user).

## Localisation

- `Strings = typeof en` — the English dictionary is the schema. TypeScript refuses to compile if the German dictionary drifts.
- `resolveInitialLang({ stored, deviceLocale, autoDetectLocale })` is pure, testable and documents the precedence: stored > (device locale, only if enabled) > `DEFAULT_LANG`.
- Default is German for the Germany-first release. Device-locale seeding is available but off; the stored user choice always wins.

## What is deliberately not here

- **No global styling library.** Design tokens + `StyleSheet` are enough. Tailwind or CSS-in-JS would earn zero and cost bundle size.
- **No Redux / Zustand / Recoil.** One `Context` is enough for an app whose state fits in a phone's RAM.
- **No animation library.** RN's `Animated` covers what we need; a big fade on route change is enough.
- **No cloud vision pipeline.** Barcode frames are read locally with Expo Camera, matched against installed packs and reviewed before pantry insertion. Images are not stored or uploaded.
- **No generative LLM dependency.** Downloadable semantic concepts and the tiny local search model improve recognition, but deterministic parsing and matching remain the mandatory fallback.
