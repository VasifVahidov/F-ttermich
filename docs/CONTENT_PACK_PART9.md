# Part 9 — real offline barcode intake

Part 9 replaces the inactive barcode prototype with a real camera and local
lookup workflow while keeping the app usable in Expo Go.

## Runtime flow

1. `expo-camera` reads EAN-8, UPC-A, UPC-E or EAN-13 from the device camera.
2. The GS1 modulo-10 check digit is validated locally.
3. User-confirmed mappings are checked first.
4. Enabled downloadable `barcode-index` packs are checked next.
5. Unknown codes open an explicit ingredient picker instead of guessing.
6. The reviewed item is saved as a normal pantry batch.
7. Optional user mappings are stored locally in SQLite for future scans.

No image, barcode or product name is uploaded.

## New content type

`BarcodeProduct` records live inside normal verified content packs:

```json
{
  "id": "demo-milk",
  "barcodes": ["2000000000015"],
  "name": { "de": "Demo Vollmilch", "en": "Demo whole milk" },
  "ingredientId": "milk",
  "quantity": 1,
  "unit": "Liter",
  "location": "fridge",
  "packId": "pack.barcode-starter",
  "version": 1
}
```

The bundled development registry now exposes `pack.barcode-starter`, containing
12 internal-use demo GTINs. These codes are deliberately not presented as real
retail products. Production catalogs can later be hosted and downloaded through
the same pack manager.

## Local corrections

A user can assign any valid unknown barcode to one installed ingredient. This
creates a `UserBarcodeMapping` in the local database. User mappings override
pack records, so catalog mistakes can be corrected without waiting for a pack
update.

## Store-build readiness

`expo-camera` is configured through its Expo config plugin. The same screen runs
in Expo Go now and remains part of the future App Store / Google Play build.
