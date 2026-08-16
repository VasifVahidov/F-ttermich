export type LocalAIModelId = 'qwen3-1.7b-q4km' | 'qwen3-4b-instruct-q4km';

export type LocalAIModel = {
  id: LocalAIModelId;
  title: string;
  shortTitle: string;
  description: { de: string; en: string };
  sizeBytes: number;
  fileName: string;
  downloadUrl: string;
  parameterLabel: string;
  quantization: string;
  recommended: boolean;
  minimumMemoryGb: number;
  capability: Array<'text' | 'ingredient-understanding'>;
};

// GGUF files are deliberately not bundled with the application binary.
// They are downloaded on demand and kept in the app's document directory.
export const LOCAL_AI_MODELS: LocalAIModel[] = [
  {
    id: 'qwen3-1.7b-q4km',
    title: 'Qwen3 1.7B · Q4_K_M',
    shortTitle: 'Qwen3 1.7B',
    description: {
      de: 'Empfohlen für Handys. Versteht freie Zutatenangaben auf Deutsch und Englisch, ohne dass jede Zutat vorher im statischen Katalog stehen muss.',
      en: 'Recommended for phones. Understands free-form ingredient input in German and English without requiring every ingredient to exist in the static catalog first.',
    },
    // bartowski GGUF is listed at roughly 1.28 GB. This is an approximate UI value;
    // the installed file size is read from disk after download.
    sizeBytes: 1_280_000_000,
    fileName: 'Qwen3-1.7B-Q4_K_M.gguf',
    downloadUrl: 'https://huggingface.co/bartowski/Qwen_Qwen3-1.7B-GGUF/resolve/main/Qwen3-1.7B-Q4_K_M.gguf?download=true',
    parameterLabel: '1.7B',
    quantization: 'Q4_K_M',
    recommended: true,
    minimumMemoryGb: 4,
    capability: ['text', 'ingredient-understanding'],
  },
  {
    id: 'qwen3-4b-instruct-q4km',
    title: 'Qwen3 4B Instruct · Q4_K_M',
    shortTitle: 'Qwen3 4B',
    description: {
      de: 'Stärker, aber deutlich schwerer. Für Geräte mit mehr Arbeitsspeicher; nicht als Standard auf älteren iPhones gedacht.',
      en: 'Stronger, but much heavier. Intended for devices with more memory rather than being the default on older iPhones.',
    },
    sizeBytes: 2_500_000_000,
    fileName: 'Qwen3-4B-Instruct-2507-Q4_K_M.gguf',
    downloadUrl: 'https://huggingface.co/bartowski/Qwen_Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf?download=true',
    parameterLabel: '4B',
    quantization: 'Q4_K_M',
    recommended: false,
    minimumMemoryGb: 6,
    capability: ['text', 'ingredient-understanding'],
  },
];

export const RECOMMENDED_LOCAL_AI_MODEL = LOCAL_AI_MODELS.find((m) => m.recommended)!;

export function getLocalAIModel(id: LocalAIModelId): LocalAIModel {
  const model = LOCAL_AI_MODELS.find((candidate) => candidate.id === id);
  if (!model) throw new Error(`Unknown local AI model: ${id}`);
  return model;
}

export function formatModelSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const gb = bytes / 1_000_000_000;
  if (gb >= 1) return `${gb.toFixed(gb >= 10 ? 0 : 1)} GB`;
  return `${Math.round(bytes / 1_000_000)} MB`;
}
