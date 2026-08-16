export const PANTRY_VISION_MODEL = {
  id: 'smolvlm2-500m-q8',
  title: 'SmolVLM2 500M · Q8_0',
  shortTitle: 'SmolVLM2 Vision',
  description: {
    de: 'Kompaktes lokales Bildmodell für Pantry-Fotos. Erkennt mehrere sichtbare Lebensmittel in einem Bild; die Ergebnisse werden vor dem Speichern immer geprüft.',
    en: 'Compact local vision model for pantry photos. Detects multiple visible foods in one image; results are always reviewed before saving.',
  },
  modelFileName: 'SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
  projectorFileName: 'mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf',
  modelUrl: 'https://huggingface.co/ggml-org/SmolVLM2-500M-Video-Instruct-GGUF/resolve/main/SmolVLM2-500M-Video-Instruct-Q8_0.gguf?download=true',
  projectorUrl: 'https://huggingface.co/ggml-org/SmolVLM2-500M-Video-Instruct-GGUF/resolve/main/mmproj-SmolVLM2-500M-Video-Instruct-Q8_0.gguf?download=true',
  modelSizeBytes: 437_000_000,
  projectorSizeBytes: 109_000_000,
  totalSizeBytes: 546_000_000,
  minimumMemoryGb: 4,
} as const;
