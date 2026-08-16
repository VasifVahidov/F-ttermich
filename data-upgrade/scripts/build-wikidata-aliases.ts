/**
 * Query Wikidata's SPARQL endpoint for multilingual labels + aliases
 * for every canonical FütterMich ingredient.
 *
 *   Endpoint: https://query.wikidata.org/sparql
 *   Licence:  Wikidata contents are CC0 (public domain) — no obligations.
 *   Etiquette: Wikidata asks for a descriptive User-Agent identifying
 *              your bot and a contact URL. This script sets one.
 *
 * Usage:
 *   npx tsx data-upgrade/scripts/build-wikidata-aliases.ts \\
 *     [--out data-upgrade/data/aliases.wikidata.json]
 *
 * The script sends one query per ingredient (small, polite, cache-friendly)
 * rather than a single monster query. Each query resolves the ingredient
 * name to a Q-id via wbsearchentities, then pulls labels + altLabels in
 * en and de through SPARQL. Results are merged with the human-curated
 * aliases.curated.json if you pass --merge.
 */
import fs from 'node:fs';
import path from 'node:path';
import { INGREDIENTS } from '@/data/ingredients';

const SPARQL = 'https://query.wikidata.org/sparql';
const SEARCH = 'https://www.wikidata.org/w/api.php';
const UA = 'FuettermichAliasBot/0.1 (https://github.com/YOUR_USERNAME/fuettermich; open source pantry app)';

const outPath = argValue('--out') ?? 'data-upgrade/data/aliases.wikidata.json';
const doMerge = process.argv.includes('--merge');

function argValue(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

interface OutRow { qid: string; en: string[]; de: string[]; }
const results: Record<string, OutRow> = {};

for (const ing of INGREDIENTS) {
  const englishName = ing.names.en?.one ?? ing.id.replace(/-/g, ' ');
  const qid = await resolveQid(englishName);
  if (!qid) {
    console.log(`  – ${ing.id}: no Wikidata match for "${englishName}"`);
    continue;
  }
  const row = await fetchLabelsAndAliases(qid);
  results[ing.id] = { qid, ...row };
  console.log(`  ✓ ${ing.id.padEnd(20)} ${qid.padEnd(10)} de:${row.de.length} en:${row.en.length}`);
  await sleep(120); // stay well under Wikidata rate limits
}

// Optional merge with the curated file (curated wins on duplicates).
if (doMerge) {
  const curatedPath = 'data-upgrade/data/aliases.curated.json';
  if (fs.existsSync(curatedPath)) {
    const curated = JSON.parse(fs.readFileSync(curatedPath, 'utf8')).aliases as Record<string, { de: string[]; en: string[] }>;
    for (const id of Object.keys(results)) {
      const c = curated[id];
      if (!c) continue;
      results[id].en = dedupe([...c.en, ...results[id].en]);
      results[id].de = dedupe([...c.de, ...results[id].de]);
    }
  }
}

function dedupe(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of arr) {
    const k = s.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k); out.push(s.trim());
  }
  return out;
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({
  meta: {
    source: 'Wikidata (CC0)',
    endpoint: SPARQL,
    generatedAt: new Date().toISOString(),
    ingredientCount: Object.keys(results).length,
    merged: doMerge,
  },
  aliases: results,
}, null, 2));

console.log(`\nwrote ${outPath} — ${Object.keys(results).length} ingredients`);

// ── helpers ────────────────────────────────────────────────────────
async function resolveQid(name: string): Promise<string | null> {
  const url = new URL(SEARCH);
  url.searchParams.set('action', 'wbsearchentities');
  url.searchParams.set('search', name);
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '3');
  url.searchParams.set('type', 'item');
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`wbsearchentities ${res.status}`);
  const data = await res.json() as { search: Array<{ id: string; description?: string; label?: string }> };
  // Prefer a result whose description mentions "food", "vegetable", "fruit", "plant", "herb", "spice", "dairy".
  const foodish = /food|vegetable|fruit|plant|herb|spice|dairy|edible|cereal|grain|meat|drink|beverage|dish|ingredient|legume|cheese|oil|sauce|condiment/i;
  const hit = data.search.find((s) => foodish.test(s.description ?? '')) ?? data.search[0];
  return hit?.id ?? null;
}

async function fetchLabelsAndAliases(qid: string): Promise<{ en: string[]; de: string[] }> {
  const q = `
    SELECT ?label ?alt WHERE {
      OPTIONAL { wd:${qid} rdfs:label ?label . FILTER(LANG(?label) IN ("en","de")) }
      OPTIONAL { wd:${qid} skos:altLabel ?alt . FILTER(LANG(?alt) IN ("en","de")) }
    }`.trim();
  const url = new URL(SPARQL);
  url.searchParams.set('query', q);
  url.searchParams.set('format', 'json');
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' } });
  if (!res.ok) throw new Error(`sparql ${res.status}`);
  const data = await res.json() as { results: { bindings: Array<{ label?: { value: string; 'xml:lang': string }; alt?: { value: string; 'xml:lang': string } }> } };
  const en: string[] = []; const de: string[] = [];
  for (const b of data.results.bindings) {
    for (const v of [b.label, b.alt]) {
      if (!v) continue;
      const bucket = v['xml:lang'] === 'de' ? de : v['xml:lang'] === 'en' ? en : null;
      if (bucket) bucket.push(v.value);
    }
  }
  return { en: dedupe(en), de: dedupe(de) };
}

function sleep(ms: number): Promise<void> { return new Promise((r) => setTimeout(r, ms)); }
