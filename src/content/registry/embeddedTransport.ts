import germanManifest from '@/content/packs/development/german-everyday/manifest.json';
import germanContents from '@/content/packs/development/german-everyday/contents.json';
import turkishManifest from '@/content/packs/development/turkish-alltag/manifest.json';
import turkishContents from '@/content/packs/development/turkish-alltag/contents.json';
import knowledgeManifest from '@/content/packs/development/food-knowledge-starter/manifest.json';
import knowledgeContents from '@/content/packs/development/food-knowledge-starter/contents.json';
import smartSearchManifest from '@/content/packs/development/smart-search-starter/manifest.json';
import smartSearchContents from '@/content/packs/development/smart-search-starter/contents.json';
import barcodeManifest from '@/content/packs/development/barcode-starter/manifest.json';
import barcodeContents from '@/content/packs/development/barcode-starter/contents.json';

const EMBEDDED_DOCUMENTS: Record<string, unknown> = {
  'embedded://pack.german-everyday/manifest.json': germanManifest,
  'embedded://pack.german-everyday/contents.json': germanContents,
  'embedded://pack.turkish-alltag/manifest.json': turkishManifest,
  'embedded://pack.turkish-alltag/contents.json': turkishContents,
  'embedded://pack.food-knowledge-starter/manifest.json': knowledgeManifest,
  'embedded://pack.food-knowledge-starter/contents.json': knowledgeContents,
  'embedded://pack.smart-search-starter/manifest.json': smartSearchManifest,
  'embedded://pack.smart-search-starter/contents.json': smartSearchContents,
  'embedded://pack.barcode-starter/manifest.json': barcodeManifest,
  'embedded://pack.barcode-starter/contents.json': barcodeContents,
};

export function readEmbeddedDocument(url: string): string | null {
  const value = EMBEDDED_DOCUMENTS[url];
  return value === undefined ? null : JSON.stringify(value);
}
