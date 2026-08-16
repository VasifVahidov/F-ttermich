# FütterMich

**FütterMich is a private-first pantry assistant.**
**No account. No cloud. No ads. No tracking. Works offline. Everything stays on your device.**

It helps turn the food you already have into meals before it goes to waste.

Ask, in English or German:

> *I have rice, salt, onions and carrots. I only have one pan. How do I cook something?*
> *Ich habe Reis, Salz, Zwiebeln und Karotten. Nur eine Pfanne. 20 Minuten. Was kann ich kochen?*

The app recognises ingredients, extracts constraints (one pan, 20 minutes, no oven, for 4 people, cheap, high protein…), prioritises food that will go bad soon, and returns a small, honest set of recipes with step-by-step instructions written for absolute beginners — with real heat levels, stove-scale mapping, timers, visual cues and safety notes.

## Highlights

- **Local-first, offline-first.** No account, no login, no cloud, no analytics, no tracking. The base app runs without an internet connection. Optional cuisine, ingredient-knowledge, tips and smart-search packs are downloaded once, verified, stored locally and then used offline. A deterministic ingredient parser + local recipe matcher answers most queries with no model. An optional tiny quantized search model is downloaded as JSON and runs fully offline even in Expo Go.
- **Two languages.** New installations follow the device language when it is German or English; other locales fall back to German. Existing stored language choices remain manual after updates, and the mode can be changed any time in Settings.
- **Serious about food safety.** Distinguishes MHD (Mindesthaltbarkeitsdatum, a quality date) from Verbrauchsdatum (use-by, a safety limit). Conservative for high-risk products. Never tells you to taste-test food that might not be safe. Optional local reminders are scheduled on the device and open the use-first screen.
- **Real pantry intake.** Type several ingredients with quantities, choose from the installed catalog, use the detailed manual form, or scan EAN/UPC barcodes with the on-device camera. Every proposed batch is reviewed before it touches local storage; unknown terms stay visible instead of being silently guessed.
- **Explainable recommendations.** Every recipe shows the reasons it fits — "you have all the main ingredients", "it uses ingredients that should be used soon", "you only need one pan", "you liked this before". When no exact recipe fits, reviewed JSON cooking templates can build a safe flexible idea from known ingredients. No opaque free-form generation.
- **Beginner-safe recipes.** Every step spells out heat level, approximate quantities, when to use a lid, what the food should look like, and what a common mistake looks like — for someone using a stove for the first time.
- **Resumable cooking.** Active recipes, current steps and timers persist locally across navigation, backgrounding and restarts. Completion records actual duration, private notes and your own rating; pantry quantities change only after review.
- **Universal.** One Expo + React Native + TypeScript codebase for iOS, Android and web.
- **Free and open source.** MIT.

## Deliberate non-goals

No social feed. No streaks. No coins. No leaderboards. No influencer recipes. No AI marketing surface. No fake precision on calories. No paywall. No subscription. No fake buttons for features that don't exist yet.

## Getting started

```bash
npm install
npm run start:dev    # Metro for the installed development build (native AI needs custom native code)
npm run build:packs  # derive pack counts and checksums
npm run check:packs  # fail if a committed manifest is stale
npm run verify:packs # validate bundled/development packs and references
npm run web          # web only; native llama/vision features fall back gracefully
npm run typecheck    # strict TypeScript, whole project
npm run typecheck:pure # dependency-light search/content typecheck
npm test             # domain, content-pack, search and barcode tests
npm run build:web    # static PWA export
```

Native AI builds do **not** run in Expo Go because `llama.rn` is a custom native module. Install dependencies, create an EAS development build once (`eas build --profile development --platform ios` or Android), install that build on the phone, then use `npm run start:dev` for normal development.

Node ≥ 18.18. See `docs/ARCHITECTURE.md` for how the pieces fit together, `docs/PACK_FORMAT.md` for the pack contract, `docs/CONTENT_PACK_PART3.md` for the online registry/download flow, `docs/CONTENT_PACK_PART4.md` for offline smart search, and `docs/CONTENT_PACK_PART5.md` for downloadable ingredient knowledge and tips, and `docs/CONTENT_PACK_PART6.md` for semantic concepts, plus `docs/CONTENT_PACK_PART7.md` for the tiny offline ML model and `docs/CONTENT_PACK_PART8.md` for the review-first pantry intake flow, plus `docs/CONTENT_PACK_PART9.md` for offline barcode scanning and local product mappings, and `docs/CONTENT_PACK_PART10.md` for local expiry reminders, plus `docs/PART_13_LANGUAGE_PARSER_PARITY.md` for device-language mode and parser parity, and `docs/PART_14_GERMAN_PACK_AUTHORING.md` for the first substantial cuisine pack and the pack-authoring pipeline.

## Project layout

```
app/                       Expo Router screens
src/
  components/              Design-system primitives + composed rows/cards
  design/tokens.ts         Colours, spacing, radii, type — the whole design system
  domain/                  Pure TypeScript. No React Native imports.
    parsing/parser.ts      Natural-language ingredient + constraint parser (EN/DE, compounds, keyboard variants)
    matching/matcher.ts    Deterministic recipe scoring, explainable
    expiry/expiry.ts       MHD vs Verbrauchsdatum, shelf-life estimates
    reminders/             Pure local-notification planning
    pantry/deduction.ts    Never silently deducts — proposes, user confirms
    pantry/intake.ts       Quantities, units, fractions and reviewable pantry drafts
    barcode/               GTIN validation, UPC/EAN normalization and local lookup
    taste/taste.ts         Bounded local taste learning
    cooking/session.ts      Resumable steps, timers and completion history
    cooking/nutrition.ts    Pack-backed nutrition without invented weights
    heat/heat.ts           Normalised heat → user's stove scale
  content/                 JSON packs, registry client, verifier and installer
  search/                  Offline hybrid search, semantic concepts + quantized local ML runtime
  notifications/           Native local-reminder adapter + web fallback
  data/                    Compatibility exports + preservation metadata
  storage/                 StorageAdapter (SQLite + in-memory fallback)
  state/AppState.tsx       One small provider, no external state library
  i18n/                    Full EN + DE dictionaries + a stored/device-locale resolver
  illustrations/           Hand-drawn SVG ingredient art, mascots, wordmark, icons
tests/                     Unit tests across parser / matcher / search / packs / expiry / taste / i18n
docs/                      Architecture, privacy, pack format, data sources, roadmap
```

## Screens

Home · Results · Recipe detail · Cook mode (resumable steps and timers, real completion history) · Pantry text intake/review · Dynamic ingredient picker · Manual batch entry · Camera barcode scanner · Barcode review/local correction · Pantry list · Pantry item edit · Expiry center ("use first") · Local reminder settings · Saved · Packs · Settings · Privacy (export / import / delete all) · About.

## Data & licensing

All shipped ingredient and recipe content is original and released under this project's licence. Downloadable pack sources — including licensing constraints of Open Food Facts, government food data and open recipe corpora — are catalogued in `docs/DATA_SOURCES.md`. Recipe expressive text from copyrighted sites (Chefkoch, NYT Cooking, etc.) is not used and never will be.

## Contributing

`docs/CONTRIBUTING.md`. Anything an absolute beginner in the kitchen would find unclear is worth a pull request. Same for ingredient illustrations — the SVG registry falls back to a lettered chip until each is drawn.

## Licence

MIT (code and original content). See `LICENSE`. Third-party runtime dependencies list their own licences via `npm ls --all`; no GPL is in the tree.

## Part 6 — Multi-food camera recognition

See `PART6_MULTI_FOOD_VISION.md`. The old static onion photo demo has been replaced by a camera → local multimodal model → multi-item review → batch-add flow. The camera vision model is downloaded separately from the text model and remains fully on-device.


## Part 9 — Functional audit

See `PART9_FUNCTIONAL_AUDIT.md`. This pass removes dead controls and demo scanner affordances, makes deep-link back navigation safe, closes remaining pantry EN/DE leaks, prevents losing unsaved photo detections, waits for app data before vision matching, and adds the native dependencies required by the cooking/dev-client flows.
