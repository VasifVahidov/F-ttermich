import type { Ingredient, Lang, PantryIntakeDraft, PantryIntakeItem, StorageLocation } from '@/domain/types';
import { parsePantryIntake, normalizePantryUnit } from '@/domain/pantry/intake';
import { getLocalAIInstallState } from './LocalAIModelManager.native';
import { getLocalAIModel } from './modelCatalog';
import { customIngredientFromAI } from './ingredientAIShared';

let loadedUri: string | null = null;
let contextPromise: Promise<any> | null = null;

const CATEGORIES = ['vegetable','fruit','herb','protein','dairy','grain','canned','oil','sauce','spice','baking','other'] as const;
const LOCATIONS = ['fridge','freezer','pantry','counter','cellar'] as const;

async function getContext(uri: string): Promise<any> {
  if (loadedUri === uri && contextPromise) return contextPromise;
  loadedUri = uri;
  contextPromise = (async () => {
    const { initLlama } = await import('llama.rn');
    return initLlama({
      model: uri,
      n_ctx: 2048,
      n_batch: 256,
      n_gpu_layers: 99,
      use_mlock: false,
    });
  })();
  return contextPromise;
}

type AIItem = {
  raw: string;
  existingIngredientId: string;
  canonicalName: string;
  englishName: string;
  germanName: string;
  quantity: number | null;
  unit: string;
  category: Ingredient['category'];
  location: StorageLocation;
  highRisk: boolean;
};

type AIOutput = { items: AIItem[] };

function catalogForPrompt(ingredients: Ingredient[]): string {
  return ingredients.map((ingredient) => {
    const aliases = [ingredient.names.en.one, ingredient.names.de.one, ...(ingredient.names.en.aliases ?? []), ...(ingredient.names.de.aliases ?? [])]
      .filter(Boolean).slice(0, 8).join('|');
    return `${ingredient.id}=${aliases}`;
  }).join('\n');
}

function schema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      items: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            raw: { type: 'string' },
            existingIngredientId: { type: 'string' },
            canonicalName: { type: 'string' },
            englishName: { type: 'string' },
            germanName: { type: 'string' },
            quantity: { anyOf: [{ type: 'number' }, { type: 'null' }] },
            unit: { type: 'string' },
            category: { type: 'string', enum: [...CATEGORIES] },
            location: { type: 'string', enum: [...LOCATIONS] },
            highRisk: { type: 'boolean' },
          },
          required: ['raw','existingIngredientId','canonicalName','englishName','germanName','quantity','unit','category','location','highRisk'],
        },
      },
    },
    required: ['items'],
  };
}

export async function understandPantryInput(
  input: string,
  ingredients: Ingredient[],
  lang: Lang,
): Promise<{ draft: PantryIntakeDraft; usedAI: boolean; modelLabel?: string }> {
  const deterministic = parsePantryIntake(input, ingredients);
  const install = await getLocalAIInstallState();
  if (!install.installedUri || !install.installedModelId) return { draft: deterministic, usedAI: false };

  // Fast path: don't wake a 1-2 GB model if the deterministic parser already
  // understood the complete message.
  if (deterministic.items.length > 0 && deterministic.unknown.length === 0 && deterministic.ambiguous.length === 0) {
    return { draft: deterministic, usedAI: false };
  }

  const context = await getContext(install.installedUri);
  const prompt = `Extract grocery/pantry ingredients from the user's message. Input may be German, English, mixed, misspelled, or colloquial.\n\nRules:\n- Return one item per real food ingredient. Ignore sentences that are not foods.\n- Preserve quantity and unit when present. quantity=null and unit=\"\" when absent.\n- If the ingredient clearly matches ONE catalog entry below, set existingIngredientId to that exact id.\n- If it is a real ingredient that is NOT in the catalog (for example chicken breast if chicken is absent), existingIngredientId MUST be \"\". Do not force a wrong match.\n- For new ingredients, provide short canonical English/German names, category, sensible storage location, and highRisk=true for raw meat/fish and similarly perishable animal foods.\n- Do not invent quantities.\n\nCATALOG:\n${catalogForPrompt(ingredients)}\n\nUSER LANGUAGE: ${lang}\nUSER INPUT: ${input}`;

  let result: any;
  try {
    result = await context.completion({
      messages: [
        { role: 'system', content: 'You are an offline pantry parser. Return only the requested structured JSON.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_schema', json_schema: { name: 'pantry_items', strict: true, schema: schema() } },
      n_predict: 512,
      temperature: 0.05,
      top_p: 0.9,
    });
  } finally {
    // Do not keep a 1-2.5 GB text context resident while the user later opens
    // camera vision. Reloading is slower, but this avoids two native models
    // competing for RAM on 4 GB-class phones.
    try { await context.release(); } catch {}
    loadedUri = null;
    contextPromise = null;
  }

  let parsed: AIOutput;
  try { parsed = JSON.parse(result.text) as AIOutput; }
  catch { return { draft: deterministic, usedAI: false }; }

  const byId = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  const items: PantryIntakeItem[] = [];
  for (const ai of parsed.items ?? []) {
    const existing = ai.existingIngredientId ? byId.get(ai.existingIngredientId) : undefined;
    if (existing) {
      items.push({
        ingredientId: existing.id,
        raw: ai.raw || input,
        quantity: typeof ai.quantity === 'number' && Number.isFinite(ai.quantity) ? ai.quantity : undefined,
        unit: normalizePantryUnit(ai.unit) || undefined,
        confidence: 'fuzzy',
      });
      continue;
    }
    if (!ai.canonicalName?.trim()) continue;
    const customIngredient = customIngredientFromAI(ai);
    items.push({
      ingredientId: customIngredient.id,
      customIngredient,
      raw: ai.raw || input,
      quantity: typeof ai.quantity === 'number' && Number.isFinite(ai.quantity) ? ai.quantity : undefined,
      unit: normalizePantryUnit(ai.unit) || undefined,
      confidence: 'fuzzy',
    });
  }

  if (!items.length) return { draft: deterministic, usedAI: false };
  return {
    draft: { raw: input.trim(), items, ambiguous: [], unknown: [] },
    usedAI: true,
    modelLabel: getLocalAIModel(install.installedModelId).shortTitle,
  };
}
