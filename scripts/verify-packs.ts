/**
 * Verifies the shape and self-consistency of every bundled pack.
 *
 * Run with:  npx ts-node scripts/verify-packs.ts
 *
 * The script does NOT enforce SHA-256 checksums for the built-in pack
 * (its checksum field is "bundled" — see docs/PACK_FORMAT.md). It does
 * enforce every other structural invariant: unique recipe ids, every
 * referenced ingredient exists in the catalog, all localised fields
 * present, and every required-ingredient list is non-empty.
 */
import { INGREDIENTS } from '../src/data/ingredients';
import { ALLTAG_RECIPES } from '../src/data/packs/alltag';
import { INSTALLED_PACKS } from '../src/data/packs/manifest';

const known = new Set(INGREDIENTS.map((i) => i.id));
const problems: string[] = [];

const seenRecipeIds = new Set<string>();
for (const r of ALLTAG_RECIPES) {
  if (seenRecipeIds.has(r.id)) problems.push(`duplicate recipe id: ${r.id}`);
  seenRecipeIds.add(r.id);
  if (!r.title.en || !r.title.de) problems.push(`recipe ${r.id}: missing title in EN or DE`);
  if (!r.description.en || !r.description.de) problems.push(`recipe ${r.id}: missing description`);
  const required = r.ingredients.filter((ri) => ri.required);
  if (required.length === 0) problems.push(`recipe ${r.id}: no required ingredients`);
  for (const ri of r.ingredients) {
    if (!known.has(ri.ingredientId)) problems.push(`recipe ${r.id}: unknown ingredient ${ri.ingredientId}`);
    for (const sub of ri.substitutes ?? []) {
      if (!known.has(sub)) problems.push(`recipe ${r.id}: unknown substitute ${sub} (for ${ri.ingredientId})`);
    }
  }
  if (r.steps.length === 0) problems.push(`recipe ${r.id}: no steps`);
}

const seenPackIds = new Set<string>();
for (const p of INSTALLED_PACKS) {
  if (seenPackIds.has(p.id)) problems.push(`duplicate pack id: ${p.id}`);
  seenPackIds.add(p.id);
  if (!p.bundled && p.checksum === 'bundled') {
    problems.push(`pack ${p.id}: non-bundled pack cannot use checksum "bundled"`);
  }
}

if (problems.length === 0) {
  const packSummary = INSTALLED_PACKS.map((p) => `${p.id}@${p.version}`).join(', ');
  // eslint-disable-next-line no-console
  console.log(`ok — ${INGREDIENTS.length} ingredients, ${ALLTAG_RECIPES.length} recipes, packs: ${packSummary}`);
  process.exit(0);
}

// eslint-disable-next-line no-console
console.error('Pack verification found problems:');
for (const p of problems) console.error(`  - ${p}`);
process.exit(1);
