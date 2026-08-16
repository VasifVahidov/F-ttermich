# Part 13 — language parity and safer natural-language parsing

This part completes the v0.2 parser/language milestone without adding a cloud service or model dependency.

## Device-language mode

New installations now use **Automatic** language mode. The app reads the best available BCP-47 locale from the JavaScript runtime and selects German or English. Unsupported languages fall back to German for the Germany-first release.

Existing installations are migrated conservatively: old settings already contain a `lang` field but no `languageMode`, so they are treated as **manual**. An update therefore never changes an existing user's interface language.

The Settings screen now offers:

- Automatic
- English
- Deutsch

Selecting English or German switches to manual mode. Selecting Automatic immediately resolves the device locale and persists the mode for future launches.

## Parser parity

The deterministic parser now understands broader German and English phrasing for:

- one pan / skillet / frying pan
- one pot / saucepan
- no oven / without an oven / oven-free
- under, within or at most N minutes
- half an hour
- `serves four`, `four servings`, `für vier Personen`
- budget-friendly / low-cost
- minimal cleanup / little washing up
- high-protein / protein-rich
- electric stove, hob or cooktop scales 1–6, 1–9 and 1–10
- gas and induction cooktops

It also accepts numeric fractions and common German/English number words in the quick-input field.

## German compounds

Selected food compounds are split only when the ending is a known dish word. Examples:

- `Kartoffelsuppe` → Kartoffel
- `Tomatensauce` → Tomate
- `Möhrensalat` → Karotte
- `Kartoffel-Zwiebel-Suppe` → Kartoffel + Zwiebel

The parser deliberately does **not** scan arbitrary words for ingredient substrings. For example, `Reißverschluss` is not interpreted as Reis.

## Keyboard spelling parity

German keyboard variants are folded into the same search key:

- Möhren = Moehren
- Soße = Sosse
- günstig = guenstig

The original user text remains unchanged in the UI; folding is only used for lookup.

## Compatibility

- Expo Go compatible
- No native dependency
- No network request
- Existing settings and backup snapshots remain importable
- Deterministic parser remains authoritative for safety and matching
