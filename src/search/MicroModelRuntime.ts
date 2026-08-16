import type { Lang, MicroSearchModel, SearchConcept } from '@/domain/types';
import type { SemanticConceptMatch } from '@/search/types';

export interface MicroModelPrediction {
  modelId: string;
  conceptId: string;
  score: number;
}

/**
 * Runs the tiny int8 hashed-linear model entirely in JavaScript. The model is
 * deliberately small enough for Expo Go and low-end modern phones; no network,
 * native ML runtime or model initialization step is required.
 */
export function predictMicroSearchConcepts(
  query: string,
  lang: Lang,
  models: MicroSearchModel[],
  concepts: SearchConcept[],
): SemanticConceptMatch[] {
  const conceptById = new Map(concepts.map((concept) => [concept.id, concept]));
  const predictions: MicroModelPrediction[] = [];

  for (const model of models) {
    if (!model.languages.includes(lang)) continue;
    const prediction = predictWithModel(query, model);
    if (prediction) predictions.push(prediction);
  }

  // Multiple installed model packs may cover the same concept. Keep the most
  // confident result and never let model output invent a target not present in
  // the enabled, validated content catalog.
  const bestByConcept = new Map<string, MicroModelPrediction>();
  for (const prediction of predictions) {
    const current = bestByConcept.get(prediction.conceptId);
    if (!current || prediction.score > current.score) bestByConcept.set(prediction.conceptId, prediction);
  }

  return [...bestByConcept.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .flatMap((prediction) => {
      const concept = conceptById.get(prediction.conceptId);
      if (!concept) return [];
      return [{
        conceptId: concept.id,
        kind: concept.kind,
        label: concept.label[lang],
        matchedPhrase: query.trim(),
        score: prediction.score,
        ingredientIds: concept.ingredientIds ?? [],
        recipeIds: concept.recipeIds ?? [],
        templateIds: concept.templateIds ?? [],
        constraints: concept.constraints ?? {},
      } satisfies SemanticConceptMatch];
    });
}

export function predictWithModel(query: string, model: MicroSearchModel): MicroModelPrediction | null {
  if (model.kind !== 'hashed-linear-v1' || model.featureVersion !== 1) return null;
  const features = vectorizeHashedText(query, model.featureBuckets);
  if (features.length === 0) return null;

  const logits = model.labels.map((_, labelIndex) => {
    let value = model.bias[labelIndex] ?? 0;
    const offset = labelIndex * model.featureBuckets;
    for (const [bucket, featureValue] of features) {
      value += (model.weights[offset + bucket] ?? 0) * model.weightScale * featureValue;
    }
    return value;
  });
  const probabilities = softmax(logits);
  const ranked = probabilities
    .map((score, index) => ({ score, index }))
    .sort((a, b) => b.score - a.score);
  const first = ranked[0];
  const second = ranked[1];
  if (!first) return null;

  const label = model.labels[first.index];
  const margin = first.score - (second?.score ?? 0);
  if (!label || label === model.unknownLabel) return null;
  if (first.score < model.confidenceThreshold || margin < 0.08) return null;

  return { modelId: model.id, conceptId: label, score: first.score };
}

/**
 * Version 1 feature extractor. Keep in sync with
 * scripts/train-micro-search-model.py.
 */
export function vectorizeHashedText(text: string, buckets: number): Array<[bucket: number, value: number]> {
  const normalized = normalizeForModel(text);
  if (!normalized || buckets <= 0) return [];
  const tokens = normalized.split(' ').filter(Boolean);
  const counts = new Map<number, number>();
  const add = (feature: string) => {
    const bucket = fnv1a(feature) % buckets;
    counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
  };

  for (const token of tokens) {
    add(`w:${token}`);
    if (token.length >= 4) add(`p:${token.slice(0, 4)}`);
    const padded = `^${token}$`;
    for (let index = 0; index <= padded.length - 3; index += 1) {
      add(`c:${padded.slice(index, index + 3)}`);
    }
  }
  for (let index = 0; index < tokens.length - 1; index += 1) {
    add(`b:${tokens[index]}_${tokens[index + 1]}`);
  }

  let squaredLength = 0;
  for (const value of counts.values()) squaredLength += value * value;
  const length = Math.sqrt(squaredLength);
  if (!length) return [];
  return [...counts.entries()].map(([bucket, value]) => [bucket, value / length]);
}

function normalizeForModel(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exponents = values.map((value) => Math.exp(value - max));
  const total = exponents.reduce((sum, value) => sum + value, 0);
  return total > 0 ? exponents.map((value) => value / total) : values.map(() => 0);
}
