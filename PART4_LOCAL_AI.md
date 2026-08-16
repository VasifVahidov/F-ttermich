# Part 4 — Local AI model delivery

This pass adds the model-management layer without coupling pantry parsing to an LLM yet.

- First native launch offers an optional recommended local model download.
- Downloads screen now has a dedicated Local Intelligence section.
- Recommended model: Qwen3 1.7B Q4_K_M (~1.28 GB).
- Optional stronger model: Qwen3 4B Instruct Q4_K_M (~2.5 GB).
- Models are downloaded directly to app document storage and are not copied through the JS heap.
- Only one LLM is kept installed at a time to avoid wasting several GB.
- Users can remove/reinstall the model at any time.
- The app still works without the LLM.
- Web build does not download multi-GB models.

Part 5 will connect the installed GGUF path to native inference and use structured output for pantry normalization. That native runtime requires a development/store build; Expo Go cannot contain arbitrary llama.cpp native modules.
