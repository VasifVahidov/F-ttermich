import type { BarcodeProduct, UserBarcodeMapping } from '@/domain/types';
import { barcodeLookupKeys, isValidGtin, normalizeBarcode } from './gtin';

export type BarcodeLookupResult =
  | { status: 'invalid'; barcode: string }
  | { status: 'user'; barcode: string; mapping: UserBarcodeMapping }
  | { status: 'pack'; barcode: string; product: BarcodeProduct }
  | { status: 'unknown'; barcode: string };

export function lookupBarcode(
  rawBarcode: string,
  products: BarcodeProduct[],
  userMappings: UserBarcodeMapping[],
): BarcodeLookupResult {
  const barcode = normalizeBarcode(rawBarcode);
  if (!isValidGtin(barcode)) return { status: 'invalid', barcode };
  const keys = new Set(barcodeLookupKeys(barcode));

  // User-confirmed mappings intentionally override downloadable catalogs.
  const mapping = userMappings.find((item) => barcodeLookupKeys(item.barcode).some((key) => keys.has(key)));
  if (mapping) return { status: 'user', barcode, mapping };

  const product = products.find((item) => item.barcodes.some((candidate) =>
    barcodeLookupKeys(candidate).some((key) => keys.has(key)),
  ));
  if (product) return { status: 'pack', barcode, product };

  return { status: 'unknown', barcode };
}
