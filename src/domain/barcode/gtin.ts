/** Normalize a scanner/manual barcode to digits only. */
export function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, '');
}

/** EAN-8, UPC-A, EAN-13 and GTIN-14 are supported. */
export function isSupportedGtinLength(value: string): boolean {
  return [8, 12, 13, 14].includes(value.length);
}

/** Validate the standard modulo-10 GS1 check digit. */
export function isValidGtin(value: string): boolean {
  const digits = normalizeBarcode(value);
  if (!isSupportedGtinLength(digits)) return false;
  const body = digits.slice(0, -1);
  const expected = calculateGtinCheckDigit(body);
  return digits.endsWith(expected);
}

export function calculateGtinCheckDigit(body: string): string {
  const digits = normalizeBarcode(body);
  if (!digits || digits.length > 13) throw new Error('GTIN body must contain 1 to 13 digits.');
  let sum = 0;
  for (let index = digits.length - 1, position = 0; index >= 0; index -= 1, position += 1) {
    const digit = Number(digits[index]);
    sum += digit * (position % 2 === 0 ? 3 : 1);
  }
  return String((10 - (sum % 10)) % 10);
}

/**
 * Lookup variants for UPC-A / EAN-13 equivalence. A UPC-A code may be
 * reported by one scanner as 12 digits and another as EAN-13 with a leading 0.
 */
export function barcodeLookupKeys(value: string): string[] {
  const normalized = normalizeBarcode(value);
  if (!normalized) return [];
  const keys = new Set<string>([normalized]);

  // UPC-A may be surfaced as EAN-13 with one leading zero, and a GTIN-14
  // container may represent the same item with another leading zero.
  let compact = normalized;
  while (compact.length > 12 && compact.startsWith('0')) {
    compact = compact.slice(1);
    keys.add(compact);
  }

  if (normalized.length === 12) {
    keys.add(`0${normalized}`);
    keys.add(`00${normalized}`);
  } else if (normalized.length === 13 && normalized.startsWith('0')) {
    keys.add(`0${normalized}`);
  }

  return [...keys];
}
