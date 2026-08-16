import type { Ingredient, Lang, StorageLocation } from '@/domain/types';
import { customIngredientFromAI } from './ingredientAIShared';
import { normalizePantryUnit } from '@/domain/pantry/intake';
import { getVisionInstallState } from './VisionModelManager.native';

export type VisionFoodCandidate = {
  id: string;
  ingredientId: string;
  customIngredient?: Ingredient;
  name: string;
  quantity?: number;
  unit?: string;
  confidence: number;
  location: StorageLocation;
  selected: boolean;
};

const CATEGORIES = ['vegetable','fruit','herb','protein','dairy','grain','canned','oil','sauce','spice','baking','other'] as const;
const LOCATIONS = ['fridge','freezer','pantry','counter','cellar'] as const;

function catalogForPrompt(ingredients: Ingredient[]): string {
  return ingredients.map((ingredient) => `${ingredient.id}=${ingredient.names.en.one}|${ingredient.names.de.one}|${(ingredient.names.en.aliases ?? []).slice(0,4).join('|')}|${(ingredient.names.de.aliases ?? []).slice(0,4).join('|')}`).join('\n');
}

function outputSchema() {
  return {
    type: 'object', additionalProperties: false,
    properties: {
      foods: {
        type: 'array', maxItems: 24,
        items: {
          type: 'object', additionalProperties: false,
          properties: {
            existingIngredientId: { type: 'string' },
            canonicalName: { type: 'string' },
            englishName: { type: 'string' },
            germanName: { type: 'string' },
            quantity: { anyOf: [{ type: 'number' }, { type: 'null' }] },
            unit: { type: 'string' },
            category: { type: 'string', enum: [...CATEGORIES] },
            location: { type: 'string', enum: [...LOCATIONS] },
            highRisk: { type: 'boolean' },
            confidence: { type: 'number', minimum: 0, maximum: 1 },
          },
          required: ['existingIngredientId','canonicalName','englishName','germanName','quantity','unit','category','location','highRisk','confidence'],
        },
      },
    }, required: ['foods'],
  };
}

async function getContext(modelUri: string, projectorUri: string) {
  const { initLlama } = await import('llama.rn');
  const context = await initLlama({ model: modelUri, n_ctx: 2048, n_batch: 256, n_gpu_layers: 99, ctx_shift: false, use_mlock: false });
  const ok = await context.initMultimodal({ path: projectorUri, use_gpu: true });
  if (!ok) { try { await context.release(); } catch {} throw new Error('Vision projector could not be initialized.'); }
  return context;
}

export async function recognizePantryPhoto(imageUri: string, ingredients: Ingredient[], lang: Lang): Promise<VisionFoodCandidate[]> {
  const install = await getVisionInstallState();
  if (!install.installed || !install.modelUri || !install.projectorUri) throw new Error(lang === 'de' ? 'Das Kamera-KI-Modell ist noch nicht installiert.' : 'The camera AI model is not installed yet.');
  const context = await getContext(install.modelUri, install.projectorUri);
  const prompt = `Inspect this pantry/fridge/grocery photo and list each clearly visible food ingredient as a separate item. Detect multiple different foods, not just the most prominent object. Do not list plates, packaging, utensils, furniture, labels or non-food objects. If several identical loose items are clearly countable, quantity may be the visible count and unit should be "piece". For liquids/packaged foods where exact amount is not visible, quantity must be null. Never invent weight or volume. If uncertain whether something is food, omit it. Match an existing catalog id only when the visual food clearly corresponds to it; otherwise use an empty existingIngredientId and provide clean English and German names. confidence is your visual confidence from 0 to 1. User UI language: ${lang}.\n\nCATALOG:\n${catalogForPrompt(ingredients)}`;
  let result: any;
  try {
    result = await context.completion({
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: imageUri } }] }],
      response_format: { type: 'json_schema', json_schema: { name: 'pantry_photo', strict: true, schema: outputSchema() } },
      n_predict: 700,
      temperature: 0.05,
      top_p: 0.9,
    });
  } finally {
    // Vision is used in short bursts. Free both projector and model context
    // immediately so the camera flow does not leave hundreds of MB resident.
    try { await context.releaseMultimodal(); } catch {}
    try { await context.release(); } catch {}
  }
  let parsed: any;
  try { parsed = JSON.parse(result.text); } catch { throw new Error(lang === 'de' ? 'Das Bild konnte nicht zuverlässig ausgewertet werden. Bitte erneut fotografieren.' : 'The image could not be analyzed reliably. Please take another photo.'); }
  const byId = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  const seen = new Set<string>();
  const out: VisionFoodCandidate[] = [];
  for (const food of parsed.foods ?? []) {
    const existing = food.existingIngredientId ? byId.get(food.existingIngredientId) : undefined;
    const custom = existing ? undefined : customIngredientFromAI(food);
    const ingredientId = existing?.id ?? custom!.id;
    const dedupeKey = ingredientId;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const name = existing ? existing.names[lang].one : custom!.names[lang].one;
    out.push({
      id: `${ingredientId}-${out.length}`,
      ingredientId,
      customIngredient: custom,
      name,
      quantity: typeof food.quantity === 'number' && Number.isFinite(food.quantity) && food.quantity > 0 ? food.quantity : undefined,
      unit: typeof food.unit === 'string' && food.unit.trim() ? normalizePantryUnit(food.unit.trim()) : undefined,
      confidence: Math.max(0, Math.min(1, Number(food.confidence) || 0)),
      location: food.location ?? existing?.defaultLocation ?? custom?.defaultLocation ?? 'pantry',
      selected: Number(food.confidence) >= 0.35,
    });
  }
  return out;
}
