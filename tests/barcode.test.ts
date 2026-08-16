import { describe, expect, it } from 'vitest';
import { barcodeLookupKeys, calculateGtinCheckDigit, isValidGtin, lookupBarcode, normalizeBarcode } from '@/domain/barcode';
import type { BarcodeProduct, UserBarcodeMapping } from '@/domain/types';

const product: BarcodeProduct = {
  id: 'demo-milk',
  barcodes: ['2000000000015'],
  name: { de: 'Demo Milch', en: 'Demo milk' },
  ingredientId: 'milk',
  quantity: 1,
  unit: 'Liter',
  packId: 'pack.barcode-starter',
  version: 1,
};

describe('GTIN utilities', () => {
  it('normalizes and validates supported codes', () => {
    expect(normalizeBarcode('2000 0000-0001 5')).toBe('2000000000015');
    expect(isValidGtin('2000000000015')).toBe(true);
    expect(isValidGtin('2000000000016')).toBe(false);
    expect(calculateGtinCheckDigit('200000000001')).toBe('5');
  });

  it('treats UPC-A and zero-prefixed EAN-13 as lookup variants', () => {
    expect(barcodeLookupKeys('123456789012')).toEqual(expect.arrayContaining(['123456789012', '0123456789012']));
    expect(barcodeLookupKeys('0123456789012')).toEqual(expect.arrayContaining(['0123456789012', '123456789012', '00123456789012']));
    expect(barcodeLookupKeys('00123456789012')).toEqual(expect.arrayContaining(['00123456789012', '0123456789012', '123456789012']));
  });
});

describe('barcode lookup', () => {
  it('finds products from installed packs', () => {
    expect(lookupBarcode('2000000000015', [product], [])).toMatchObject({ status: 'pack', product: { id: 'demo-milk' } });
  });

  it('prefers a user-confirmed mapping over a pack record', () => {
    const mapping: UserBarcodeMapping = {
      barcode: '2000000000015',
      ingredientId: 'oat-milk',
      productName: 'My correction',
      createdAt: '2026-08-03T00:00:00.000Z',
      updatedAt: '2026-08-03T00:00:00.000Z',
    };
    expect(lookupBarcode('2000000000015', [product], [mapping])).toMatchObject({ status: 'user', mapping: { ingredientId: 'oat-milk' } });
  });

  it('does not pretend an unknown or invalid barcode exists', () => {
    expect(lookupBarcode('2000000000992', [product], [])).toMatchObject({ status: 'unknown' });
    expect(lookupBarcode('123', [product], [])).toMatchObject({ status: 'invalid' });
  });
});
