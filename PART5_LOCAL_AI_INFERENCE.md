# Part 5 — Local AI ingredient understanding

This pass connects the model installed in Part 4 to pantry text understanding.

- `llama.rn` is configured as the native llama.cpp runtime.
- The deterministic parser remains the fast path and is used when it fully understands the input.
- Unknown/ambiguous free-form input can be sent to the installed local model from the inline Pantry composer.
- Inference is constrained with a JSON schema: ingredient name, canonical catalog id when applicable, quantity, unit, category, storage location, and high-risk flag.
- The model is explicitly told not to force an unknown real food into an unrelated static catalog entry.
- Real foods outside the packaged catalog are stored as a local `customIngredient` snapshot on the pantry batch. This is what allows items such as chicken breast to exist even when no chicken record shipped in the original static pack.
- Existing catalog ingredients are still preferred whenever there is a clear match so recipes/search can continue to use canonical ids.
- The GGUF context is kept warm after first use to avoid reloading the model for every pantry message.
- Web and builds without an installed model fall back to the deterministic parser.

Important: `llama.rn` contains custom native code. This version must be tested with an Expo development build / EAS build, not Expo Go.

## Install/build note

`package-lock.json` is intentionally omitted in this handoff because this environment could not reach npm long enough to regenerate a lockfile after adding the native dependency. Run `npm install` once on your development machine; npm will create a fresh lockfile including `llama.rn@0.12.8`. Then build a development client with EAS. Do not use Expo Go for this part.
