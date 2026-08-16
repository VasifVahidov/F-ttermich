/**
 * Extract a barcode-to-product pack from Open Food Facts, filtered to
 * products sold in Germany.
 *
 *   Source: https://world.openfoodfacts.org/data  (ODbL)
 *   Parquet dump: https://huggingface.co/datasets/openfoodfacts/product-database
 *
 *   Licence: ODbL for the database, DbCL / CC-BY-SA-3.0 for individual
 *   contents. This is a share-alike licence: the resulting pack MUST be
 *   released under ODbL and attributed to "Open Food Facts contributors".
 *   See LICENSE.txt written by this script.
 *
 * Usage:
 *   1. Download the Parquet dump:
 *      curl -L -o data-upgrade/downloads/off-food.parquet \\
 *        https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet
 *   2. Install a Parquet reader (Node has no bundled one):
 *        npm i --no-save @dsnp/parquetjs
 *   3. Run:  npx tsx data-upgrade/scripts/build-off-pack.ts
 *
 * The full dump is >4M rows. This script streams row-by-row and only
 * keeps products with `countries_tags` containing "en:germany". Expect
 * ~200-400 MB of RAM peak; drop the write cadence lower if that's tight.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const PARQUET = 'data-upgrade/downloads/off-food.parquet';
const OUT_DIR = 'data-upgrade/packs/off-products-de';

const LICENSE_OFF = `Open Food Facts — Products (Germany subset)
Source: https://world.openfoodfacts.org
© Open Food Facts contributors

This derivative database is published under the same terms as the
upstream Open Food Facts database:

  Database rights: Open Database License 1.0 (ODbL)
    https://opendatacommons.org/licenses/odbl/1-0/
  Contents:        Database Contents License 1.0 (DbCL)
                   (individual records may be under CC-BY-SA-3.0)

Two obligations apply to reuse:

  1. ATTRIBUTION. Credit "Open Food Facts contributors" and link back
     to https://world.openfoodfacts.org
  2. SHARE-ALIKE. If you improve this database and redistribute the
     improved version, the improvements must be under ODbL as well.

Product images (not included in this pack) are separately licensed
under CC-BY-SA-3.0.
`;

const ATTRIBUTION_OFF = {
  packId: 'pack.off-products-de',
  sources: [
    {
      name: 'Open Food Facts',
      publisher: 'Open Food Facts contributors',
      license: 'ODbL 1.0 (database) / DbCL 1.0 (contents)',
      url: 'https://world.openfoodfacts.org',
      obligations: ['attribution', 'share-alike'],
    },
  ],
};

if (!fs.existsSync(PARQUET)) {
  console.error(`No file at ${PARQUET}.`);
  console.error(`Download from https://huggingface.co/datasets/openfoodfacts/product-database first.`);
  process.exit(1);
}

interface Product {
  code: string;
  product_name: string;
  brands?: string;
  categories_tags?: string[];
  ingredients_text_de?: string;
  ingredients_text_en?: string;
  allergens_tags?: string[];
  quantity?: string;
}

const products: Product[] = [];
let scanned = 0;

// Dynamic import to keep this file loadable without the optional dep.
const parquet = await import('@dsnp/parquetjs' as string).catch(() => {
  console.error('Install parquet reader first:  npm i --no-save @dsnp/parquetjs');
  process.exit(1);
});

const reader = await parquet.ParquetReader.openFile(PARQUET);
const cursor = reader.getCursor([
  'code', 'product_name', 'brands', 'countries_tags',
  'categories_tags', 'ingredients_text_de', 'ingredients_text_en',
  'allergens_tags', 'quantity',
]);

let row: Record<string, unknown> | null;
// eslint-disable-next-line no-cond-assign
while ((row = await cursor.next())) {
  scanned += 1;
  if (scanned % 100_000 === 0) process.stdout.write(`\rscanned ${scanned.toLocaleString()}, kept ${products.length.toLocaleString()}`);

  const countries = row.countries_tags as string[] | undefined;
  if (!countries?.includes('en:germany')) continue;

  const code = String(row.code ?? '');
  const name = String(row.product_name ?? '').trim();
  if (!code || !name) continue;

  products.push({
    code,
    product_name: name,
    brands: strOrUndef(row.brands),
    categories_tags: (row.categories_tags as string[] | undefined)?.slice(0, 6),
    ingredients_text_de: strOrUndef(row.ingredients_text_de)?.slice(0, 400),
    ingredients_text_en: strOrUndef(row.ingredients_text_en)?.slice(0, 400),
    allergens_tags: row.allergens_tags as string[] | undefined,
    quantity: strOrUndef(row.quantity),
  });
}
await reader.close();
process.stdout.write('\n');

function strOrUndef(v: unknown): string | undefined {
  const s = typeof v === 'string' ? v.trim() : '';
  return s || undefined;
}

// ── emit pack ──────────────────────────────────────────────────────
fs.mkdirSync(OUT_DIR, { recursive: true });

const contents = { schemaVersion: 1, products };
const contentsJson = JSON.stringify(contents);
const checksum = 'sha256:' + crypto.createHash('sha256').update(contentsJson).digest('hex');

const manifest = {
  id: 'pack.off-products-de',
  title: { de: 'Produkte (Deutschland)', en: 'Products (Germany)' },
  version: '1.0.0',
  language: ['de', 'en'],
  recipeCount: 0,
  productCount: products.length,
  approxSizeKb: Math.ceil(contentsJson.length / 1024),
  license: 'ODbL 1.0 (database) / DbCL 1.0 (contents)',
  attribution: 'Open Food Facts contributors',
  checksum,
  bundled: false,
};

fs.writeFileSync(path.join(OUT_DIR, 'pack.json'), JSON.stringify(manifest, null, 2));
fs.writeFileSync(path.join(OUT_DIR, 'contents.json'), contentsJson);
fs.writeFileSync(path.join(OUT_DIR, 'LICENSE.txt'), LICENSE_OFF);
fs.writeFileSync(path.join(OUT_DIR, 'attribution.json'), JSON.stringify(ATTRIBUTION_OFF, null, 2));

console.log(`\nOFF pack written to ${OUT_DIR}`);
console.log(`  scanned ${scanned.toLocaleString()} products`);
console.log(`  kept    ${products.length.toLocaleString()} DE products`);
console.log(`  size    ${(contentsJson.length / 1024 / 1024).toFixed(1)} MB`);
