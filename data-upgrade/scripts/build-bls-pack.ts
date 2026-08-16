/**
 * Turn a downloaded BLS 4.0 (Bundeslebensmittelschlüssel) CSV into a
 * FütterMich nutrition pack.
 *
 *   Source: https://blsdb.de/download  (Max Rubner-Institut, CC BY 4.0)
 *   You must accept the download page; the CSV is not fetched from here.
 *
 * Usage:
 *   1. Download BLS_4.0.csv from https://blsdb.de/download
 *   2. Save it to data-upgrade/downloads/BLS_4.0.csv
 *   3. Run:  npx tsx data-upgrade/scripts/build-bls-pack.ts
 *
 * Output: data-upgrade/packs/bls-nutrition-de/{pack.json, contents.json,
 *   LICENSE.txt, attribution.json}
 *
 * The mapping file (data-upgrade/data/bls-mapping.json) associates BLS
 * SBLS codes with FütterMich canonical ingredient IDs. Unmatched BLS
 * rows are printed at the end so you can extend the mapping.
 *
 * The CSV column layout follows BLS 4.0's published documentation. If
 * you get a different column order (e.g. semi-colon vs tab separator),
 * adjust DELIM and the header parsing below.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { INGREDIENTS } from '@/data/ingredients';

const CSV_PATH = 'data-upgrade/downloads/BLS_4.0.csv';
const MAPPING_PATH = 'data-upgrade/data/bls-mapping.json';
const OUT_DIR = 'data-upgrade/packs/bls-nutrition-de';
const DELIM = /\t|;/; // BLS ships as tab-separated; some exports use ;

const LICENSE_BLS = `Bundeslebensmittelschlüssel (BLS), Version 4.0
© 2025 Max Rubner-Institut

This nutrition data derived from BLS 4.0 is licensed under
Creative Commons Attribution 4.0 International (CC BY 4.0):
https://creativecommons.org/licenses/by/4.0/

You must give appropriate credit to the Max Rubner-Institut, provide a
link to the licence, and indicate if changes were made. You may do so
in any reasonable manner, but not in any way that suggests the licensor
endorses you or your use.

The FütterMich transformation of this data (selection of nutrients,
mapping to canonical ingredient IDs, JSON serialisation) is a derivative
work and is also released under CC BY 4.0.
`;

const ATTRIBUTION_BLS = {
  packId: 'pack.bls-nutrition-de',
  sources: [
    {
      name: 'Bundeslebensmittelschlüssel (BLS)',
      version: '4.0',
      publisher: 'Max Rubner-Institut',
      year: '2025',
      license: 'CC BY 4.0',
      url: 'https://blsdb.de',
      citation: 'Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 - Deutsche Nährstoffdatenbank',
    },
  ],
};

if (!fs.existsSync(CSV_PATH)) {
  console.error(`No file at ${CSV_PATH}.`);
  console.error(`Download BLS 4.0 from https://blsdb.de/download first.`);
  process.exit(1);
}
if (!fs.existsSync(MAPPING_PATH)) {
  console.error(`No mapping at ${MAPPING_PATH}. See data-upgrade/README.md.`);
  process.exit(1);
}

interface Mapping { [sblsCode: string]: string; } // sblsCode → canonical ingredient id
interface NutritionRow {
  ingredientId: string;
  sblsCode: string;
  bezeichnung: string; // BLS German name, for provenance
  kcalPer100g: number | null;
  proteinPer100g: number | null;
  fatPer100g: number | null;
  carbsPer100g: number | null;
  fibrePer100g: number | null;
  saltPer100g: number | null;
}

const mapping: Mapping = JSON.parse(fs.readFileSync(MAPPING_PATH, 'utf8'));
const known = new Set(INGREDIENTS.map((i) => i.id));
const nutrition = new Map<string, NutritionRow>(); // by ingredient id, best row wins
const unmatchedTop: Array<{ code: string; name: string; freq: number }> = [];

const raw = fs.readFileSync(CSV_PATH, 'utf8');
const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
if (lines.length < 2) { console.error('CSV appears empty'); process.exit(1); }

// BLS 4.0 header includes at minimum: SBLS, ST (Bezeichnung), and nutrient
// codes like GJ (kJ), GCAL (kcal), ZE (protein), ZF (fat), ZK (carbs),
// ZB (fibre), GKB (salt). Column names vary by export; grep by header.
const header = lines[0].split(DELIM).map((h) => h.trim());
const col = (name: string) => header.indexOf(name);
const iCode = col('SBLS');
const iName = col('ST');
const iKcal = col('GCAL');
const iProt = col('ZE');
const iFat = col('ZF');
const iCarb = col('ZK');
const iFibre = col('ZB');
const iSalt = col('GKB');

if (iCode < 0 || iName < 0) {
  console.error('Missing SBLS or ST column in header. First columns:', header.slice(0, 10));
  process.exit(1);
}

for (const line of lines.slice(1)) {
  const cells = line.split(DELIM);
  const sbls = cells[iCode]?.trim();
  if (!sbls) continue;
  const canonical = mapping[sbls];
  if (!canonical) {
    unmatchedTop.push({ code: sbls, name: cells[iName]?.trim() ?? '', freq: 1 });
    continue;
  }
  if (!known.has(canonical)) {
    console.warn(`  ! mapping for ${sbls} → ${canonical} but canonical id not in catalog; skipping`);
    continue;
  }
  const row: NutritionRow = {
    ingredientId: canonical,
    sblsCode: sbls,
    bezeichnung: cells[iName]?.trim() ?? '',
    kcalPer100g: num(cells[iKcal]),
    proteinPer100g: num(cells[iProt]),
    fatPer100g: num(cells[iFat]),
    carbsPer100g: num(cells[iCarb]),
    fibrePer100g: num(cells[iFibre]),
    saltPer100g: num(cells[iSalt]),
  };
  // Keep the first mapping; the mapping file is expected to point at
  // the raw/canonical form, not e.g. "carrot, boiled".
  if (!nutrition.has(canonical)) nutrition.set(canonical, row);
}

function num(v: string | undefined): number | null {
  if (!v) return null;
  const n = parseFloat(v.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

// ── emit pack ──────────────────────────────────────────────────────
fs.mkdirSync(OUT_DIR, { recursive: true });

const contents = {
  schemaVersion: 1,
  ingredientNutrition: [...nutrition.values()],
};
const contentsJson = JSON.stringify(contents, null, 2);
const checksum = 'sha256:' + crypto.createHash('sha256').update(contentsJson).digest('hex');

const manifest = {
  id: 'pack.bls-nutrition-de',
  title: { de: 'BLS Nährwerte', en: 'BLS nutrition' },
  version: '1.0.0',
  language: ['de', 'en'],
  recipeCount: 0,
  ingredientCount: nutrition.size,
  approxSizeKb: Math.ceil(contentsJson.length / 1024),
  license: 'CC BY 4.0',
  attribution: 'Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0',
  checksum,
  bundled: false,
};

fs.writeFileSync(path.join(OUT_DIR, 'pack.json'), JSON.stringify(manifest, null, 2));
fs.writeFileSync(path.join(OUT_DIR, 'contents.json'), contentsJson);
fs.writeFileSync(path.join(OUT_DIR, 'LICENSE.txt'), LICENSE_BLS);
fs.writeFileSync(path.join(OUT_DIR, 'attribution.json'), JSON.stringify(ATTRIBUTION_BLS, null, 2));

console.log(`\nBLS pack written to ${OUT_DIR}`);
console.log(`  ${nutrition.size}/${INGREDIENTS.length} canonical ingredients covered`);
console.log(`  ${unmatchedTop.length} unmatched BLS rows`);
if (unmatchedTop.length > 0) {
  console.log(`\nTop unmatched BLS rows (extend data-upgrade/data/bls-mapping.json):`);
  for (const r of unmatchedTop.slice(0, 20)) {
    console.log(`  ${r.code}\t${r.name}`);
  }
}
