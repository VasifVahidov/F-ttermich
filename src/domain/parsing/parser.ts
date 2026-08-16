import type { Constraints, DetectedIngredient, Ingredient, ParseResult, StoveScale } from '@/domain/types';

const AMBIGUOUS_TERMS: Record<string, string[]> = {
  paprika: ['bell-pepper-red', 'paprika-sweet'],
};

/** Lowercase, Unicode-normalise, trim and collapse whitespace. */
export function normalize(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ').trim();
}

/**
 * Search folding keeps user-visible text unchanged while making German keyboard
 * variants equivalent: Möhren/moehren and Soße/sosse resolve to one key.
 */
function foldForSearch(s: string): string {
  return normalize(s)
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue');
}

// ── Alias index ───────────────────────────────────────────────
interface AliasCatalog {
  aliasIndex: Map<string, string>;
  aliasKeys: string[];
  compoundAliasKeys: string[];
}

const catalogCache = new WeakMap<Ingredient[], AliasCatalog>();

function getAliasCatalog(ingredients: Ingredient[]): AliasCatalog {
  const cached = catalogCache.get(ingredients);
  if (cached) return cached;

  const aliasIndex = new Map<string, string>();
  for (const ing of ingredients) {
    for (const lang of ['de', 'en'] as const) {
      const names = ing.names[lang];
      for (const raw of [names.one, names.other, ...(names.aliases ?? [])]) {
        const key = foldForSearch(raw);
        if (!(key in AMBIGUOUS_TERMS)) aliasIndex.set(key, ing.id);
      }
    }
  }

  const aliasKeys = [...aliasIndex.keys()];
  const catalog = {
    aliasIndex,
    aliasKeys,
    compoundAliasKeys: aliasKeys
      .filter((key) => key.length >= 4 && !key.includes(' '))
      .sort((a, b) => b.length - a.length),
  };
  catalogCache.set(ingredients, catalog);
  return catalog;
}

// ── Fuzzy matching ────────────────────────────────────────────
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[n];
}

function fuzzyLookup(term: string, catalog: AliasCatalog): string | undefined {
  // Short words and broad edit distances make ordinary words look like foods.
  // Exact short names still work; fuzzy correction starts at four characters.
  if (term.length < 4) return undefined;
  const max = term.length <= 8 ? 1 : 2;
  let best: { id: string; d: number } | undefined;
  for (const key of catalog.aliasKeys) {
    if (Math.abs(key.length - term.length) > max) continue;
    const d = levenshtein(term, key);
    if (d <= max && (!best || d < best.d)) best = { id: catalog.aliasIndex.get(key)!, d };
    if (best?.d === 1) break;
  }
  return best?.id;
}

/** exact → German/English singular heuristics → fuzzy. */
function lookup(termRaw: string, catalog: AliasCatalog): { id: string; confidence: 'exact' | 'fuzzy' } | undefined {
  const term = foldForSearch(termRaw);
  if (!term) return undefined;
  const exact = catalog.aliasIndex.get(term);
  if (exact) return { id: exact, confidence: 'exact' };

  for (const suffix of ['en', 'n', 'es', 's', 'e']) {
    if (term.length > suffix.length + 2 && term.endsWith(suffix)) {
      const hit = catalog.aliasIndex.get(term.slice(0, -suffix.length));
      if (hit) return { id: hit, confidence: 'exact' };
    }
  }

  const fuzzy = fuzzyLookup(term, catalog);
  if (fuzzy) return { id: fuzzy, confidence: 'fuzzy' };
  return undefined;
}

// ── German compound words ─────────────────────────────────────
// Deliberately limited to food/dish endings. We do not scan arbitrary words for
// ingredient substrings because “Reißverschluss” must never become Reis.
const GERMAN_FOOD_COMPOUND_ENDINGS = new Set([
  'auflauf', 'bratlinge', 'brot', 'bruehe', 'burger', 'curry', 'dip', 'eintopf',
  'fuellung', 'gericht', 'gemuese', 'gratin', 'kuchen', 'nudeln', 'omelett',
  'pfanne', 'puffer', 'pueree', 'reis', 'salat', 'sauce', 'sosse', 'suppe',
  'taler', 'wrap',
]);

function lookupGermanCompound(termRaw: string, catalog: AliasCatalog): Array<{ id: string; raw: string }> {
  const folded = foldForSearch(termRaw).replace(/[^a-z0-9]/g, '');
  if (folded.length < 7) return [];

  const results: Array<{ id: string; raw: string }> = [];
  const seen = new Set<string>();

  for (const alias of catalog.compoundAliasKeys) {
    if (!folded.startsWith(alias)) continue;
    const remainderRaw = folded.slice(alias.length);
    const remainders = [
      remainderRaw,
      remainderRaw.replace(/^(?:s|n|en|er)/, ''),
    ];
    if (!remainders.some((remainder) => GERMAN_FOOD_COMPOUND_ENDINGS.has(remainder))) continue;

    const id = catalog.aliasIndex.get(alias);
    if (id && !seen.has(id)) {
      seen.add(id);
      results.push({ id, raw: termRaw });
    }
  }

  return results;
}

// ── Human numbers ─────────────────────────────────────────────
const NUMBER_WORDS: Record<string, number> = {
  ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1,
  one: 1, an: 1,
  zwei: 2, two: 2,
  drei: 3, three: 3,
  vier: 4, four: 4,
  fuenf: 5, five: 5,
  sechs: 6, six: 6,
  sieben: 7, seven: 7,
  acht: 8, eight: 8,
  neun: 9, nine: 9,
  zehn: 10, ten: 10,
  zwoelf: 12, twelve: 12,
};

function parseHumanNumber(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const folded = foldForSearch(raw);
  if (/^\d{1,3}$/.test(folded)) return Number(folded);
  return NUMBER_WORDS[folded];
}

// ── Constraints ───────────────────────────────────────────────
interface ConstraintRule {
  re: RegExp;
  apply: (c: Constraints, m: RegExpMatchArray) => void;
}

function setStoveScale(c: Constraints, max: string | undefined): void {
  const value = max === '6' || max === '9' || max === '10' ? `1-${max}` as StoveScale : undefined;
  if (value) c.stoveScale = value;
}

const CONSTRAINT_RULES: ConstraintRule[] = [
  {
    re: /\b(?:nur\s+)?(?:eine?|1|one)\s+(?:brat)?pfanne\b|\b(?:only\s+)?(?:one|1)\s+(?:frying\s+pan|pan|skillet)\b/,
    apply: (c) => { c.onePan = true; },
  },
  {
    re: /\b(?:nur\s+)?(?:ein(?:en)?|1|one)\s+topf\b|\b(?:only\s+)?(?:one|1)\s+(?:pot|saucepan)\b/,
    apply: (c) => { c.onePot = true; },
  },
  {
    re: /\bkein(?:en)?\s+(?:back)?ofen\b|\bohne\s+(?:back)?ofen\b|\bno\s+oven\b|\bwithout\s+(?:an?\s+)?oven\b|\bdon'?t\s+use\s+(?:the\s+)?oven\b|\boven[- ]free\b/,
    apply: (c) => { c.noOven = true; },
  },
  {
    re: /\b(?:unter|max(?:imal)?|hoechstens|weniger\s+als|in|under|less\s+than|at\s+most|within|max)\s*(\d{1,3})\s*(?:min(?:uten)?|minutes?|mins?)\b/,
    apply: (c, m) => { c.maxMinutes = Number(m[1]); },
  },
  {
    re: /\b(\d{1,3})\s*(?:min(?:uten)?|minutes?|mins?)\b/,
    apply: (c, m) => { c.maxMinutes = Number(m[1]); },
  },
  {
    re: /\b(?:eine\s+)?halbe\s+stunde\b|\bhalf\s+an?\s+hour\b/,
    apply: (c) => { c.maxMinutes = 30; },
  },
  {
    re: /\bschnell\b|\bquick(?:ly)?\b|\bfast\b/,
    apply: (c) => { c.maxMinutes ??= 30; },
  },
  {
    re: /\bfuer\s+(\d{1,2}|[a-z]+)(?:\s+(?:personen|leute))?\b|\bfor\s+(\d{1,2}|[a-z]+)(?:\s+people)?\b|\bserves?\s+(\d{1,2}|[a-z]+)\b|\b(\d{1,2}|[a-z]+)\s+servings?\b/,
    apply: (c, m) => {
      const value = parseHumanNumber(m[1] ?? m[2] ?? m[3] ?? m[4]);
      if (value && value <= 20) c.servings = value;
    },
  },
  {
    re: /\bwenig\s+abwasch\b|\bnicht\s+viel\s+ab(?:zu)?waschen\b|\bfew(?:er)?\s+dishes\b|\bminimal\s+(?:cleanup|washing\s+up)\b|\beasy\s+cleanup\b|\blittle\s+washing\s+up\b/,
    apply: (c) => { c.fewDishes = true; },
  },
  {
    re: /\bguenstig\b|\bbillig\b|\bwenig\s+geld\b|\bcheap\b|\bbudget(?:[- ]friendly)?\b|\blow[- ]cost\b|\binexpensive\b/,
    apply: (c) => { c.cheap = true; },
  },
  { re: /\bscharf\b|\bspicy\b|\bhot\s+food\b/, apply: (c) => { c.spicy = true; } },
  { re: /\bvegan\b|\bplant[- ]based\b/, apply: (c) => { c.vegan = true; } },
  { re: /\bvegetarisch\b|\bvegetarian\b|\bmeat[- ]free\b/, apply: (c) => { c.vegetarian = true; } },
  {
    re: /\bproteinreich\b|\bviel\s+protein\b|\bviel\s+eiweiss\b|\bhigh[- ]protein\b|\bprotein[- ]rich\b/,
    apply: (c) => { c.highProtein = true; },
  },
  {
    re: /\b(?:elektroherd|herd|electric\s+stove|stove|hob|cooktop|burner)?\s*(?:stufe[n]?|skala|scale|levels?|von|from)?\s*1\s*(?:bis|to|-|–)\s*(6|9|10)\b/,
    apply: (c, m) => setStoveScale(c, m[1]),
  },
  { re: /\binduktion(?:sherd)?\b|\binduction(?:\s+hob|\s+cooktop|\s+stove)?\b/, apply: (c) => { c.stoveScale = 'induction'; } },
  { re: /\bgasherd\b|\bgas\s+(?:hob|stove|cooktop)\b/, apply: (c) => { c.stoveScale = 'gas'; } },
];

const FILLER = [
  /\b(?:ich\s+(?:habe|hab)|i\s+(?:have|got)|i'?ve\s+got)\b/g,
  /\bich\s+moechte\b|\bi\s+want\b|\bi\s+need\b|\bich\s+brauche\b|\bi'?d\s+like\b/g,
  /\bwas\s+kann\s+ich\s+(?:damit\s+)?kochen\b\??/g,
  /\bwhat\s+can\s+i\s+(?:cook|make)(?:\s+with\s+this)?\b\??/g,
  /\bhow\s+do\s+i\s+cook(?:\s+something)?\b\??/g,
  /\bwie\s+koche\s+ich(?:\s+etwas)?\b\??/g,
  /\bzu\s*hause\b|\bat\s+home\b/g,
  /\bnoch\b/g,
  /\bnur\b(?!\s+(?:eine?|einen?|ueber))/g,
  /\bonly\b(?!\s+(?:one|1))/g,
  /\balso\b|\bsome\b|\betwas\b|\bein\s+bisschen\b|\ba\s+bit\s+of\b/g,
  /\bplease\b|\bbitte\b/g,
];

const UNIT_PATTERN = 'kg|g|l|ml|el|tl|stueck|stk|bund|dose(?:n)?|packung(?:en)?|tbsp|tsp|cups?|pieces?|pcs';
const NUMERIC_QTY_RE = new RegExp(`^(\\d+(?:[.,]\\d+)?|\\d+\\/\\d+)\\s*(${UNIT_PATTERN})?\\.?\\s+(.+)$`, 'i');
const WORD_QTY_RE = new RegExp(`^([a-zäöüß]+)\\s*(${UNIT_PATTERN})?\\.?\\s+(.+)$`, 'i');

function parseQuantityClause(clause: string): { quantity?: number; unit?: string; term: string } {
  const numeric = clause.match(NUMERIC_QTY_RE);
  if (numeric) {
    let quantity: number;
    if (numeric[1].includes('/')) {
      const [numerator, denominator] = numeric[1].split('/').map(Number);
      quantity = denominator ? numerator / denominator : numerator;
    } else {
      quantity = Number(numeric[1].replace(',', '.'));
    }
    return { quantity, unit: numeric[2]?.toLowerCase(), term: numeric[3].trim() };
  }

  const word = clause.match(WORD_QTY_RE);
  if (word) {
    const quantity = parseHumanNumber(word[1]);
    if (quantity) return { quantity, unit: word[2]?.toLowerCase(), term: word[3].trim() };
  }

  return { term: clause };
}

function addDetected(
  detectedIngredients: DetectedIngredient[],
  seen: Set<string>,
  hit: { id: string; confidence: 'exact' | 'fuzzy' },
  raw: string,
  quantity?: number,
  unit?: string,
): void {
  if (seen.has(hit.id)) return;
  seen.add(hit.id);
  detectedIngredients.push({ ingredientId: hit.id, raw, quantity, unit, confidence: hit.confidence });
}

/**
 * Deterministic parser for the quick-input/chat field.
 *
 * It understands German and English ingredient aliases, quantities, common
 * constraints, keyboard spellings and selected German food compounds. It never
 * generates recipes or safety advice; it only resolves canonical catalog IDs.
 */
export function parseInput(input: string, ingredientCatalog: Ingredient[]): ParseResult {
  const catalog = getAliasCatalog(ingredientCatalog);
  const constraints: Constraints = {};
  let text = foldForSearch(input);

  // Extract constraints first so words such as “pan” or “pot” do not become
  // unknown ingredient terms. Every rule represents one independent constraint.
  for (const rule of CONSTRAINT_RULES) {
    const m = text.match(rule.re);
    if (m) {
      rule.apply(constraints, m);
      text = text.replace(rule.re, ' ');
    }
  }

  for (const filler of FILLER) text = text.replace(filler, ' ');

  const clauses = text
    .split(/[,.;\n?!]+|\s+(?:und|and|plus|mit|with)\s+|\s*\+\s*/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const detectedIngredients: DetectedIngredient[] = [];
  const ambiguous: ParseResult['ambiguous'] = [];
  const unknown: string[] = [];
  const seen = new Set<string>();

  for (const clause of clauses) {
    const { quantity, unit, term } = parseQuantityClause(clause);
    const folded = foldForSearch(term);

    if (folded in AMBIGUOUS_TERMS) {
      ambiguous.push({ raw: term, candidates: AMBIGUOUS_TERMS[folded] });
      continue;
    }

    const hit = lookup(term, catalog);
    if (hit) {
      addDetected(detectedIngredients, seen, hit, term, quantity, unit);
      continue;
    }

    // Hyphenated food lists such as “Kartoffel-Lauch-Suppe”.
    const subTerms = term.split(/[-/]/).map((part) => part.trim()).filter(Boolean);
    let matchedPart = false;
    if (subTerms.length > 1) {
      for (const subTerm of subTerms) {
        const subHit = lookup(subTerm, catalog);
        if (subHit) {
          addDetected(detectedIngredients, seen, subHit, subTerm, quantity, unit);
          matchedPart = true;
          continue;
        }
        const compounds = lookupGermanCompound(subTerm, catalog);
        for (const compound of compounds) {
          addDetected(detectedIngredients, seen, { id: compound.id, confidence: 'exact' }, compound.raw, quantity, unit);
          matchedPart = true;
        }
      }
    }

    if (!matchedPart) {
      const compounds = lookupGermanCompound(term, catalog);
      for (const compound of compounds) {
        addDetected(detectedIngredients, seen, { id: compound.id, confidence: 'exact' }, compound.raw, quantity, unit);
        matchedPart = true;
      }
    }

    // Try meaningful words of a longer clause (“fresh carrots”, “rote Tomaten”).
    if (!matchedPart) {
      const words = term.split(' ').filter((word) => word.length > 2);
      if (words.length > 1) {
        for (const word of words) {
          const wordFolded = foldForSearch(word);
          if (wordFolded in AMBIGUOUS_TERMS) {
            ambiguous.push({ raw: word, candidates: AMBIGUOUS_TERMS[wordFolded] });
            matchedPart = true;
            continue;
          }
          const wordHit = lookup(word, catalog);
          if (wordHit) {
            addDetected(detectedIngredients, seen, wordHit, word, quantity, unit);
            matchedPart = true;
          }
        }
      }
    }

    if (!matchedPart && term.length > 1) unknown.push(term);
  }

  return { ingredients: detectedIngredients, ambiguous, unknown, constraints };
}
