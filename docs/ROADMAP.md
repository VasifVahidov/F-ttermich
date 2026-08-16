# Roadmap

Honest list of what's next, in rough order.

## v0.1.0 — this release

- ✅ EN + DE UI, English as default, DE as second, device-locale auto-detect wired but off
- ✅ Deterministic ingredient parser (EN + DE aliases, plurals, common misspellings, quantities, constraints)
- ✅ Deterministic recipe matcher with explainable `MatchReason`s and a coverage floor (no padded results)
- ✅ Offline hybrid search with recipe-intent matching, downloadable semantic vocabulary and reviewed JSON cooking templates
- ✅ JSON-driven ingredient knowledge, storage facts, seasons, rescue advice, tips and articles
- ✅ Pantry with batches, dates, storage location; expiry engine that respects MHD vs Verbrauchsdatum and is conservative for high-risk foods
- ✅ Local shopping list with manual items, recipe-missing transfer, duplicate merging and privacy export
- ✅ Device-local expiry reminders with grouped scheduling, configurable timing and no push server
- ✅ Review-first pantry intake with quantities, units, dynamic installed-pack catalog and local input history
- ✅ Resumable cook mode: persistent steps and timers, real completion history, private notes, editable 1–5 feedback and review-first pantry deductions
- ✅ Local taste profile (bounded ±3, editable, resettable)
- ✅ Storage adapter (SQLite for iOS/Android/web, in-memory fallback)
- ✅ Design system: tokens + primitive components, ~12 hand-drawn ingredient SVGs + mascots + wordmark + icons
- ✅ Screens: Home, Results, Recipe detail, Cook, Pantry list, Pantry item, Expiry, Saved, Packs, Settings, Privacy, About
- ✅ Pack format spec + loader interface; bundled `pack.alltag-grundlagen`
- ✅ 51 unit tests across parser, matcher, smart search, expiry, taste and content packs
- ✅ Strict TypeScript across the whole project

## v0.2 — Parser / language parity

- ✅ English and German parity for stove scales, oven constraints, time, servings, cleanup, budget and protein wording.
- ✅ Automatic device-language mode for new installations, with conservative migration for existing manual choices.
- ✅ Safe German food-compound tokenisation (`Kartoffelsuppe` → `Kartoffel`) without substring-scanning arbitrary words.
- ✅ German keyboard spelling parity (`Möhren` / `Moehren`, `Soße` / `Sosse`).

## v0.3 — Content

- More recipes in the base pack (target: 20–25).
- More ingredient illustrations (target: reach 60–80 canonical items drawn instead of falling back to the lettered chip).
- ✅ First substantial downloadable pack: **Deutsch / Mitteleuropäisch** with recipes, ingredients, knowledge, tips and semantic search concepts.
- ✅ Repeatable pack-authoring command that derives counts/checksums and is enforced in CI.

## v0.4 — Scanner (behind an optional pack)

- ✅ Camera + barcode reader with Expo Camera and review-first pantry intake.
- Local OCR for the ingredient list on a label.
- ✅ Downloadable barcode-index pack format plus local user corrections.
- Optional Open Food Facts product-index pack for real retail barcode → product lookup (ODbL, attributed).
- Everything remains offline after the pack downloads. UI is transparent about failure modes and stays fully usable without the scanner.

## v0.5 — Optional local semantic model

- ✅ Add downloadable bilingual semantic concepts and an asynchronous `SearchEngineRegistry` seam.
- ✅ Add a tiny quantized bilingual classifier that runs in Expo Go behind the existing `SearchEngine` interface.
- Add an optional broader multilingual ONNX embedding model for development/store builds.
- Keep `BasicSearchEngine` as the mandatory offline fallback.
- Use the model only to resolve semantic wording and ambiguous food terms; deterministic matching and safety rules remain authoritative.

## v0.6 — Optional local language model

- Small on-device model (ExecuTorch / llama.cpp) for free-form follow-up chat.
- Ships as an opt-in pack with clear size, memory and battery expectations shown on the pack card.
- The deterministic parser + matcher remains the default; the LLM only augments free-form conversation.

## Later (unscheduled)

- Web app PWA polish: proper install prompt copy, offline manifest audit, Lighthouse pass.
- Signed pack manifests + a hosted download registry.
- More languages (community-driven; the i18n schema is ready).
- Growing/planting feature — **explicitly moved out of scope for FütterMich.** Being split into a separate app.
