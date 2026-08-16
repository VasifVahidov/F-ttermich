/**
 * Merge curated aliases into src/data/ingredients.ts.
 *
 * Usage:
 *   npx tsx scripts/merge-aliases.ts               # dry run, prints diff
 *   npx tsx scripts/merge-aliases.ts --write       # rewrites the file in place
 *
 * The merge is additive: existing aliases are preserved, new ones are
 * appended, duplicates (case-insensitive) are removed, and canonical
 * `names.de.one` / `names.en.one` are never touched.
 *
 * Runs against src/data/ingredients.ts and reads data-upgrade/data/aliases.curated.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { INGREDIENTS } from '@/data/ingredients';
import type { Ingredient } from '@/domain/types';

const write = process.argv.includes('--write');
const aliasesPath = path.resolve('data-upgrade/data/aliases.curated.json');
const ingredientsSrc = path.resolve('src/data/ingredients.ts');

interface Alias { de: string[]; en: string[]; }
interface AliasFile { meta: unknown; aliases: Record<string, Alias>; }

const file: AliasFile = JSON.parse(fs.readFileSync(aliasesPath, 'utf8'));

const stats = { touched: 0, addedDe: 0, addedEn: 0, missing: [] as string[] };

const patched = INGREDIENTS.map((i) => patch(i));

function patch(i: Ingredient): Ingredient {
  const a = file.aliases[i.id];
  if (!a) { stats.missing.push(i.id); return i; }
  const dedupe = (arr: string[]): string[] => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const s of arr) {
      const k = s.trim().toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k); out.push(s.trim());
    }
    return out;
  };
  const currentDe = i.names.de?.aliases ?? [];
  const currentEn = i.names.en?.aliases ?? [];
  const nextDe = dedupe([...currentDe, ...a.de.filter((x) => x.toLowerCase() !== i.names.de?.one.toLowerCase() && x.toLowerCase() !== i.names.de?.other?.toLowerCase())]);
  const nextEn = dedupe([...currentEn, ...a.en.filter((x) => x.toLowerCase() !== i.names.en?.one.toLowerCase() && x.toLowerCase() !== i.names.en?.other?.toLowerCase())]);
  const grewDe = nextDe.length - currentDe.length;
  const grewEn = nextEn.length - currentEn.length;
  if (grewDe > 0 || grewEn > 0) {
    stats.touched += 1;
    stats.addedDe += grewDe;
    stats.addedEn += grewEn;
  }
  return {
    ...i,
    names: {
      ...i.names,
      de: { ...(i.names.de!), aliases: nextDe },
      en: { ...(i.names.en!), aliases: nextEn },
    },
  };
}

// eslint-disable-next-line no-console
console.log(`ingredients touched: ${stats.touched}/${INGREDIENTS.length}`);
// eslint-disable-next-line no-console
console.log(`  new DE aliases: ${stats.addedDe}`);
// eslint-disable-next-line no-console
console.log(`  new EN aliases: ${stats.addedEn}`);
if (stats.missing.length > 0) {
  // eslint-disable-next-line no-console
  console.log(`  no curated aliases for: ${stats.missing.join(', ')}`);
}

if (!write) {
  // eslint-disable-next-line no-console
  console.log('\ndry run — pass --write to update src/data/ingredients.ts');
  // Show a preview of the first three changes.
  const changed = patched.filter((p, ix) => JSON.stringify(p) !== JSON.stringify(INGREDIENTS[ix])).slice(0, 3);
  for (const c of changed) {
    // eslint-disable-next-line no-console
    console.log(`\n  ${c.id}:\n    de: ${JSON.stringify(c.names.de?.aliases)}\n    en: ${JSON.stringify(c.names.en?.aliases)}`);
  }
  process.exit(0);
}

// --- write mode -----------------------------------------------------
// We rewrite by regenerating a well-formatted TS source. We keep the
// existing header and imports intact — everything up to the first
// `export const INGREDIENTS` gets preserved as-is.
const original = fs.readFileSync(ingredientsSrc, 'utf8');
const marker = 'export const INGREDIENTS';
const idx = original.indexOf(marker);
if (idx < 0) throw new Error('cannot find export marker in ingredients.ts');
const head = original.slice(0, idx);

// Preserve anything after the array (other exports, helpers, docs). The array
// itself ends with `];\n`; find the matching close-bracket and keep the tail.
const afterMarker = original.slice(idx);
const arrEnd = afterMarker.indexOf('];');
if (arrEnd < 0) throw new Error('cannot find array close in ingredients.ts');
const tail = afterMarker.slice(arrEnd + 2); // everything after "];"

const rendered = renderTs(patched);
fs.writeFileSync(ingredientsSrc, head + rendered + tail);
// eslint-disable-next-line no-console
console.log(`\nwrote ${ingredientsSrc}`);

function renderTs(items: Ingredient[]): string {
  const rows = items.map((i) => `  ${JSON.stringify(i, null, 2).split('\n').join('\n  ')}`).join(',\n');
  return `export const INGREDIENTS: Ingredient[] = [\n${rows},\n];\n`;
}
