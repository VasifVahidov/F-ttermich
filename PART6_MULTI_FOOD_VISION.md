# Part 6 — Multi-food pantry photo recognition

This pass replaces the old hard-coded onion demo with a real on-device camera flow.

## What changed

- New `/pantry/photo-scan` camera screen.
- A single photo can contain several different foods.
- Added a dedicated local vision model: `SmolVLM2-500M-Video-Instruct-Q8_0` plus its multimodal projector.
- Vision model download is separate from the text model so ordinary text parsing does not need the camera model resident in memory.
- Photo recognition runs through `llama.rn` multimodal support and sends a local file URI directly to the native model. No photo upload or cloud API is used.
- Recognition is constrained to structured JSON and asks for one entry per clearly visible food.
- Unknown foods can become local custom ingredients instead of being forced into the static catalog.
- Review screen supports multiple detected items, confidence display, per-item include/exclude, optional quantity and unit correction, and one-tap batch add.
- Low-confidence detections start unchecked.
- The model is told not to invent weights or volumes. Count is only used when identical loose items are visibly countable.
- The old `onion-detected.png` demo is no longer used by the photo review screen.
- Vision and text llama contexts are explicitly released after inference to reduce RAM pressure on 4 GB-class phones.
- Downloads now exposes the camera/vision model alongside the text AI models.
- Camera permission copy now covers both barcode scanning and local pantry photos.

## Model footprint

`SmolVLM2-500M-Video-Instruct-Q8_0.gguf`: about 437 MB

`mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf`: about 109 MB

Total download: about 546 MB.

The smaller model is intentional. A larger 2.2B SmolVLM2 Q4 model is about 1.11 GB plus a ~593 MB projector and is a much worse default on 4 GB phones once the OS, camera, React Native, Metal buffers and context are considered.

## Build note

This feature uses `llama.rn` multimodal native APIs. It therefore requires the same EAS development/store build as Part 5 and does not work inside Expo Go.
