# Content packs — Part 7: tiny offline ML search model

Part 7 adds the first real on-device machine-learning model to FütterMich while
keeping the project usable inside Expo Go.

## What was added

`pack.smart-search-starter` now contains:

- 33 bilingual reviewed search concepts
- one quantized `hashed-linear-v1` classifier
- 34 output labels, including an explicit out-of-domain label
- 256 hashed text-feature buckets
- 8,704 int8 weights
- 1,190 augmented training examples

The generated JSON pack is about 128 KB before normal app/package compression.
It is downloaded, checksum-verified, installed in SQLite and then runs entirely
offline.

## Runtime flow

```text
User query
    ↓
Immediate deterministic parser/result
    ↓
MicroModelSearchEngine
    ↓
Versioned feature hashing
    ↓
Quantized local classifier
    ↓
Canonical SearchConcept id
    ↓
Deterministic recipe matcher + safety filters
```

The model never writes recipe instructions. It only resolves a query to a
validated concept already present in an enabled content pack. The existing
parser, allergen checks, pantry state, recipe matcher and reviewed cooking
templates remain authoritative.

## Why this model works in Expo Go

The model is just validated JSON plus a very small matrix. Inference is a sparse
feature-vector calculation and int8 matrix multiplication implemented in pure
TypeScript. It therefore needs no custom native module, ONNX runtime, network
connection or separate development client.

The same code runs in Expo Go, Android, iOS and web. A future ONNX embedding
engine can still register through `SearchEngineRegistry` for broader language
coverage without changing screens or the content architecture.

## Out-of-domain protection

The training data includes an explicit `__unknown__` class with unrelated
examples such as cables, laptops, bookings and household tasks. A prediction is
accepted only when:

- the top label is not `__unknown__`
- confidence is at least the model threshold
- the top-two margin is large enough
- the predicted concept exists in the enabled validated catalog

Queries that do not meet those checks fall back to the deterministic search and
remain visible as unresolved text instead of being forced into a food result.

## Training and reproducibility

The committed model was generated with:

```bash
python scripts/train-micro-search-model.py
```

The maintainer script uses a fixed FNV-1a hashing scheme mirrored exactly in
`src/search/MicroModelRuntime.ts`. It trains the classifier offline and writes
quantized weights into the smart-search pack. Training is not performed on the
phone.

## Files introduced or changed

- `src/search/MicroModelRuntime.ts`
- `src/search/MicroModelSearchEngine.ts`
- `src/search/SearchEngineRegistry.ts`
- `src/domain/types.ts`
- `src/content/types.ts`
- `src/content/validatePack.ts`
- `src/content/ContentRepository.ts`
- `scripts/train-micro-search-model.py`
- `tests/microModelSearch.test.ts`
- `src/content/packs/development/smart-search-starter/*`

## Current limitations

This is intentionally a tiny classifier, not a chat model and not a general
multilingual embedding model. It handles common bilingual food descriptions
and paraphrases covered by the downloadable concept catalog. Unknown foods
still rely on aliases, fuzzy matching, future content packs, or a later native
embedding model.
