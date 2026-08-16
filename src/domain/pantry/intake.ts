import type {
  Ingredient,
  PantryIntakeDraft,
  PantryIntakeItem,
} from '@/domain/types';
import { parseInput } from '@/domain/parsing/parser';

const DECIMAL_MARK = '__DECIMAL_COMMA__';

const UNIT_PATTERN = [
  'kg', 'kilogramm(?:e)?', 'kilograms?',
  'g', 'gramm', 'grams?',
  'l', 'liter', 'litre', 'liters?', 'litres?',
  'ml', 'milliliter', 'milliliters?',
  'el', 'esslöffel', 'essloeffel', 'tbsp', 'tablespoons?',
  'tl', 'teelöffel', 'teeloeffel', 'tsp', 'teaspoons?',
  'stück', 'stueck', 'stk', 'pcs?', 'pieces?',
  'bund', 'bunch(?:es)?',
  'dose', 'dosen', 'can', 'cans',
  'packung', 'packungen', 'pack', 'packs',
].join('|');

const QUANTITY_ONLY_RE = new RegExp(
  `^(?:\\d+(?:[.,]\\d+)?|\\d+\\s*\\/\\s*\\d+|½|¼|(?:eine?\\s+)?halbe|half|(?:eine?\\s+)?viertel|quarter)\\s*(?:${UNIT_PATTERN})\\.?$`,
  'i',
);

interface QuantityTerm {
  term: string;
  quantity?: number;
  unit?: string;
}

/**
 * Parses one pantry intake message into reviewable canonical items.
 *
 * Unlike recipe search, this parser preserves quantities and units and never
 * mutates storage. The review screen is the only place that turns the draft
 * into PantryBatch records.
 */
export function parsePantryIntake(input: string, ingredientCatalog: Ingredient[]): PantryIntakeDraft {
  const raw = input.trim();
  if (!raw) return { raw, items: [], ambiguous: [], unknown: [] };

  const clauses = splitAndMergeClauses(raw);
  const items: PantryIntakeItem[] = [];
  const ambiguous: PantryIntakeDraft['ambiguous'] = [];
  const unknown: string[] = [];

  for (const clause of clauses) {
    const parsedQuantity = extractQuantityAndUnit(clause);
    const parsed = parseInput(parsedQuantity.term, ingredientCatalog);

    for (const item of parsed.ingredients) {
      items.push({
        ingredientId: item.ingredientId,
        raw: clause,
        quantity: parsedQuantity.quantity ?? item.quantity,
        unit: parsedQuantity.unit ?? normalizeUnit(item.unit),
        confidence: item.confidence,
      });
    }

    ambiguous.push(...parsed.ambiguous);
    if (parsed.ingredients.length === 0 && parsed.ambiguous.length === 0) {
      unknown.push(...(parsed.unknown.length ? parsed.unknown : [parsedQuantity.term]));
    }
  }

  return {
    raw,
    items: mergeCompatibleItems(items),
    ambiguous: dedupeAmbiguous(ambiguous),
    unknown: [...new Set(unknown.map((value) => value.trim()).filter(Boolean))],
  };
}

export function normalizePantryUnit(raw?: string): string | undefined {
  return normalizeUnit(raw);
}

function splitAndMergeClauses(input: string): string[] {
  const protectedInput = input.replace(/(\d),(\d)/g, `$1${DECIMAL_MARK}$2`);
  const split = protectedInput
    .split(/[,;\n]+|\s+(?:und|and)\s+/i)
    .map((part) => part.replaceAll(DECIMAL_MARK, ',').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const merged: string[] = [];
  for (const clause of split) {
    if (QUANTITY_ONLY_RE.test(clause) && merged.length > 0) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${clause}`;
    } else {
      merged.push(clause);
    }
  }
  return merged;
}

function extractQuantityAndUnit(clauseRaw: string): QuantityTerm {
  const clause = clauseRaw.trim().replace(/\s+/g, ' ');

  const wordFraction = clause.match(/^(?:(?:eine?|einen?|one|an)\s+)?(halbe[nrsm]?|half|½|viertel|quarter|¼)\s+(.+)$/i);
  if (wordFraction) {
    const quantity = /viertel|quarter|¼/i.test(wordFraction[1]) ? 0.25 : 0.5;
    return { term: wordFraction[2], quantity, unit: 'Stück' };
  }

  const numericFraction = clause.match(/^(\d+)\s*\/\s*(\d+)\s+(.+)$/);
  if (numericFraction) {
    const denominator = Number(numericFraction[2]);
    if (denominator > 0) {
      return {
        term: numericFraction[3],
        quantity: Number(numericFraction[1]) / denominator,
        unit: 'Stück',
      };
    }
  }

  const suffix = clause.match(new RegExp(`^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})\\.?$`, 'i'));
  if (suffix) {
    return {
      term: suffix[1],
      quantity: parseNumber(suffix[2]),
      unit: normalizeUnit(suffix[3]),
    };
  }

  const prefix = clause.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_PATTERN})?\\s+(.+)$`, 'i'));
  if (prefix) {
    return {
      term: prefix[3],
      quantity: parseNumber(prefix[1]),
      unit: normalizeUnit(prefix[2]) ?? 'Stück',
    };
  }

  const one = clause.match(/^(eine?|einen?|one|an)\s+(.+)$/i);
  if (one) return { term: one[2], quantity: 1, unit: 'Stück' };

  return { term: clause };
}

function normalizeUnit(raw?: string): string | undefined {
  if (!raw) return undefined;
  const unit = raw.toLowerCase().replace(/\.$/, '').trim();
  if (/^(kg|kilogramm|kilogramme|kilogram|kilograms)$/.test(unit)) return 'kg';
  if (/^(g|gramm|gram|grams)$/.test(unit)) return 'g';
  if (/^(l|liter|litre|liters|litres)$/.test(unit)) return 'l';
  if (/^(ml|milliliter|milliliters)$/.test(unit)) return 'ml';
  if (/^(el|esslöffel|essloeffel|tbsp|tablespoon|tablespoons)$/.test(unit)) return 'EL';
  if (/^(tl|teelöffel|teeloeffel|tsp|teaspoon|teaspoons)$/.test(unit)) return 'TL';
  if (/^(stück|stueck|stk|pc|pcs|piece|pieces)$/.test(unit)) return 'Stück';
  if (/^(bund|bunch|bunches)$/.test(unit)) return 'Bund';
  if (/^(dose|dosen|can|cans)$/.test(unit)) return 'Dose';
  if (/^(packung|packungen|pack|packs)$/.test(unit)) return 'Packung';
  return raw;
}

function parseNumber(value: string): number {
  return Number(value.replace(',', '.'));
}

function mergeCompatibleItems(items: PantryIntakeItem[]): PantryIntakeItem[] {
  const merged: PantryIntakeItem[] = [];
  for (const item of items) {
    const unit = item.unit ?? (item.quantity != null ? 'Stück' : undefined);
    const existing = merged.find((candidate) => candidate.ingredientId === item.ingredientId && candidate.unit === unit);
    if (existing && existing.quantity != null && item.quantity != null) {
      existing.quantity += item.quantity;
      existing.raw = `${existing.raw}, ${item.raw}`;
      if (item.confidence === 'fuzzy') existing.confidence = 'fuzzy';
      continue;
    }
    merged.push({ ...item, unit });
  }
  return merged;
}

function dedupeAmbiguous(items: PantryIntakeDraft['ambiguous']): PantryIntakeDraft['ambiguous'] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.raw.toLowerCase()}|${item.candidates.join(',')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
