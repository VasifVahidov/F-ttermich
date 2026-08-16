import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Check, Chevron, Trash } from '@/illustrations/icons';
import { ProductBoxArt } from '@/illustrations/BarcodeArt';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { lookupBarcode, normalizeBarcode } from '@/domain/barcode';
import type { StorageLocation } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

const LOCATIONS: StorageLocation[] = ['fridge', 'freezer', 'pantry', 'counter', 'cellar'];

export default function BarcodeReviewScreen() {
  const { code: rawCode } = useLocalSearchParams<{ code: string }>();
  const code = normalizeBarcode(rawCode ?? '');
  const {
    ingredients,
    ingredientById,
    barcodeProducts,
    barcodeMappings,
    addBatch,
    recordPantryInput,
    upsertBarcodeMapping,
    removeBarcodeMapping,
  } = useAppState();

  const lookup = useMemo(
    () => lookupBarcode(code, barcodeProducts, barcodeMappings),
    [barcodeMappings, barcodeProducts, code],
  );

  const initial = useMemo(() => {
    if (lookup.status === 'pack') {
      return {
        ingredientId: lookup.product.ingredientId,
        productName: lookup.product.name.de,
        brand: lookup.product.brand ?? '',
        quantity: lookup.product.quantity != null ? String(lookup.product.quantity) : '',
        unit: lookup.product.unit ?? '',
        location: lookup.product.location,
      };
    }
    if (lookup.status === 'user') {
      return {
        ingredientId: lookup.mapping.ingredientId,
        productName: lookup.mapping.productName ?? '',
        brand: lookup.mapping.brand ?? '',
        quantity: lookup.mapping.quantity != null ? String(lookup.mapping.quantity) : '',
        unit: lookup.mapping.unit ?? '',
        location: lookup.mapping.location,
      };
    }
    return { ingredientId: '', productName: '', brand: '', quantity: '', unit: '', location: undefined as StorageLocation | undefined };
  }, [lookup]);

  const [ingredientId, setIngredientId] = useState(initial.ingredientId);
  const [productName, setProductName] = useState(initial.productName);
  const [brand, setBrand] = useState(initial.brand);
  const [quantity, setQuantity] = useState(initial.quantity);
  const [unit, setUnit] = useState(initial.unit);
  const [location, setLocation] = useState<StorageLocation | undefined>(initial.location);
  const [ingredientQuery, setIngredientQuery] = useState('');
  const [showPicker, setShowPicker] = useState(!initial.ingredientId);
  const [remember, setRemember] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIngredientId(initial.ingredientId);
    setProductName(initial.productName);
    setBrand(initial.brand);
    setQuantity(initial.quantity);
    setUnit(initial.unit);
    setLocation(initial.location);
    setShowPicker(!initial.ingredientId);
  }, [initial]);

  const selectedIngredient = ingredientId ? ingredientById.get(ingredientId) : undefined;
  const filteredIngredients = useMemo(() => {
    const q = ingredientQuery.trim().toLocaleLowerCase('de-DE');
    const source = q ? ingredients.filter((ingredient) => {
      const names = [
        ingredient.names.de.one,
        ingredient.names.de.other,
        ingredient.names.en.one,
        ingredient.names.en.other,
        ...(ingredient.names.de.aliases ?? []),
        ...(ingredient.names.en.aliases ?? []),
      ].join(' ').toLocaleLowerCase('de-DE');
      return names.includes(q);
    }) : ingredients;
    return source.slice(0, 24);
  }, [ingredientQuery, ingredients]);

  const save = async () => {
    if (!selectedIngredient) {
      setError('Bitte zuerst eine Zutat auswählen.');
      setShowPicker(true);
      return;
    }
    const parsedQuantity = quantity.trim() ? Number(quantity.replace(',', '.')) : undefined;
    if (parsedQuantity !== undefined && (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0)) {
      setError('Die Menge muss eine positive Zahl sein.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const now = new Date().toISOString();
      await addBatch({
        id: `barcode-${code}-${Date.now()}`,
        ingredientId: selectedIngredient.id,
        quantity: parsedQuantity,
        unit: unit.trim() || undefined,
        location: location ?? selectedIngredient.defaultLocation,
        notes: [brand.trim(), productName.trim()].filter(Boolean).join(' · ') || undefined,
        source: 'scanned',
        createdAt: now,
        updatedAt: now,
      });

      if (remember) {
        const existing = barcodeMappings.find((item) => item.barcode === code);
        await upsertBarcodeMapping({
          barcode: code,
          ingredientId: selectedIngredient.id,
          productName: productName.trim() || selectedIngredient.names.de.one,
          brand: brand.trim() || undefined,
          quantity: parsedQuantity,
          unit: unit.trim() || undefined,
          location: location ?? selectedIngredient.defaultLocation,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        });
      }

      await recordPantryInput({
        id: `scan-${code}-${Date.now()}`,
        raw: code,
        createdAt: now,
        ingredientIds: [selectedIngredient.id],
        source: 'scanned',
      });
      router.replace('/pantry');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  if (lookup.status === 'invalid') {
    return (
      <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
        <View style={styles.topBar}>
          <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.back()}><ArrowBack size={25} /></Pressable>
        </View>
        <Text style={styles.title}>Ungültiger Barcode</Text>
        <Text style={styles.subtitle}>Der eingelesene Code hat keine gültige GTIN-Prüfziffer. Bitte scanne erneut oder gib ihn manuell ein.</Text>
        <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={() => router.replace('/pantry/scan')}>
          <Text style={styles.primaryButtonText}>Erneut scannen</Text>
        </Pressable>
      </AppBackground>
    );
  }

  const sourceLabel = lookup.status === 'user' ? 'Eigene lokale Zuordnung' : lookup.status === 'pack' ? 'Offline-Paket erkannt' : 'Noch nicht im Katalog';

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={25} />
        </Pressable>
        <View style={styles.sourceBadge}><Text style={styles.sourceBadgeText}>{sourceLabel}</Text></View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.title}>{lookup.status === 'unknown' ? 'Produkt zuordnen' : 'Produkt prüfen'}</Text>
          <Text style={styles.subtitle}>Nichts wird automatisch gespeichert. Prüfe Produkt, Zutat und Menge.</Text>
        </View>
        <ProductBoxArt width={116} />
      </View>

      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Barcode</Text>
        <Text style={styles.codeValue}>{formatBarcode(code)}</Text>
      </View>

      <View style={styles.formCard}>
        <Field label="Produktname">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={productName} onChangeText={setProductName} placeholder="z. B. Vollmilch" placeholderTextColor={color.muted} style={styles.input} />
        </Field>
        <Field label="Marke (optional)">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={brand} onChangeText={setBrand} placeholder="Marke" placeholderTextColor={color.muted} style={styles.input} />
        </Field>

        <View style={styles.ingredientHeader}>
          <Text style={styles.fieldLabel}>Zutat</Text>
          {selectedIngredient ? (
            <Pressable style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]} onPress={() => setShowPicker((value) => !value)}>
              <Text style={styles.changeButtonText}>{showPicker ? 'Auswahl schließen' : 'Ändern'}</Text>
            </Pressable>
          ) : null}
        </View>

        {selectedIngredient ? (
          <View style={styles.selectedCard}>
            <IngredientIllustration illustrationId={selectedIngredient.illustrationId} name={selectedIngredient.names.de.one} size={54} />
            <View style={{ flex: 1 }}>
              <Text style={styles.selectedTitle}>{selectedIngredient.names.de.one}</Text>
              <Text style={styles.selectedMeta}>{selectedIngredient.category} · {locationLabel(location ?? selectedIngredient.defaultLocation)}</Text>
            </View>
            <Check size={22} />
          </View>
        ) : null}

        {showPicker ? (
          <View style={styles.pickerBox}>
            <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={ingredientQuery} onChangeText={setIngredientQuery} placeholder="Zutat suchen …" placeholderTextColor={color.muted} style={styles.searchInput} />
            <View style={styles.ingredientGrid}>
              {filteredIngredients.map((ingredient) => (
                <Pressable
                  key={ingredient.id}
                  style={({ pressed }) => [styles.ingredientOption, ingredient.id === ingredientId && styles.ingredientOptionSelected, pressed && styles.pressed]}
                  onPress={() => {
                    setIngredientId(ingredient.id);
                    setLocation((current) => current ?? ingredient.defaultLocation);
                    if (!productName.trim()) setProductName(ingredient.names.de.one);
                    setShowPicker(false);
                  }}
                >
                  <IngredientIllustration illustrationId={ingredient.illustrationId} name={ingredient.names.de.one} size={38} />
                  <Text style={styles.ingredientOptionText} numberOfLines={2}>{ingredient.names.de.one}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.twoCols}>
          <View style={styles.col}>
            <Field label="Menge">
              <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder="z. B. 500" placeholderTextColor={color.muted} style={styles.input} />
            </Field>
          </View>
          <View style={styles.col}>
            <Field label="Einheit">
              <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={unit} onChangeText={setUnit} placeholder="g, ml, Stück …" placeholderTextColor={color.muted} style={styles.input} />
            </Field>
          </View>
        </View>

        <Text style={styles.fieldLabel}>Lagerort</Text>
        <View style={styles.chipRow}>
          {LOCATIONS.map((item) => (
            <Pressable key={item} style={({ pressed }) => [styles.chip, location === item && styles.chipActive, pressed && styles.pressed]} onPress={() => setLocation(item)}>
              <Text style={[styles.chipText, location === item && styles.chipTextActive]}>{locationLabel(item)}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={({ pressed }) => [styles.rememberRow, pressed && styles.pressed]} onPress={() => setRemember((value) => !value)}>
          <View style={[styles.checkbox, remember && styles.checkboxActive]}>{remember ? <Check size={15} stroke={color.onCharcoal} /> : null}</View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rememberTitle}>Zuordnung auf diesem Gerät merken</Text>
            <Text style={styles.rememberText}>Beim nächsten Scan wird sie direkt vorgeschlagen. Keine Cloud-Synchronisierung.</Text>
          </View>
        </Pressable>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable disabled={saving} style={({ pressed }) => [styles.primaryButton, saving && styles.disabled, pressed && styles.pressed]} onPress={() => void save()}>
        <Check size={23} stroke={color.onCharcoal} />
        <Text style={styles.primaryButtonText}>{saving ? 'Speichern …' : 'Prüfen & zum Vorrat hinzufügen'}</Text>
      </Pressable>

      {lookup.status === 'user' ? (
        <Pressable style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]} onPress={() => void removeBarcodeMapping(code)}>
          <Trash size={19} stroke={color.dangerInk} />
          <Text style={styles.deleteButtonText}>Eigene Barcode-Zuordnung löschen</Text>
        </Pressable>
      ) : null}

      <Pressable style={({ pressed }) => [styles.scanAgainButton, pressed && styles.pressed]} onPress={() => router.replace('/pantry/scan')}>
        <Text style={styles.scanAgainText}>Anderen Barcode scannen</Text>
        <Chevron size={18} />
      </Pressable>
    </AppBackground>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text>{children}</View>;
}

function locationLabel(location?: StorageLocation) {
  switch (location) {
    case 'fridge': return 'Kühlschrank';
    case 'freezer': return 'Gefrierfach';
    case 'pantry': return 'Vorratsschrank';
    case 'counter': return 'Arbeitsfläche';
    case 'cellar': return 'Keller';
    default: return 'Nicht festgelegt';
  }
}

function formatBarcode(value: string) {
  return value.replace(/(.{4})/g, '$1 ').trim();
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  sourceBadge: { borderWidth: 1.3, borderColor: color.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: color.surface },
  sourceBadgeText: { ...type.muted, fontFamily: handFont, fontSize: 13, color: color.ink },
  hero: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroCopy: { flex: 1, minWidth: 0 },
  title: { ...type.title, fontFamily: handFont, fontSize: 34, lineHeight: 39 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginTop: 6 },
  codeCard: { marginTop: 12, borderWidth: 1.5, borderColor: color.divider, borderRadius: 16, backgroundColor: color.surface, padding: 14 },
  codeLabel: { ...type.muted, fontFamily: handFont, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  codeValue: { ...type.title, fontFamily: handFont, fontSize: 22, marginTop: 4, letterSpacing: 1.5 },
  formCard: { marginTop: 14, borderWidth: 1.7, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 16, gap: 14 },
  field: { gap: 6 },
  fieldLabel: { ...type.body, fontFamily: handFont, fontSize: 15, fontWeight: '700' },
  input: { minHeight: 50, borderWidth: 1.4, borderColor: color.divider, borderRadius: 13, paddingHorizontal: 13, color: color.ink, fontFamily: handFont, fontSize: 17, backgroundColor: color.paper },
  ingredientHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  changeButton: { borderBottomWidth: 1, borderColor: color.ink },
  changeButtonText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  selectedCard: { borderWidth: 1.4, borderColor: color.ink, borderRadius: 15, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: color.paper },
  selectedTitle: { ...type.title, fontFamily: handFont, fontSize: 19 },
  selectedMeta: { ...type.muted, fontFamily: handFont, fontSize: 13, marginTop: 3 },
  pickerBox: { borderWidth: 1.2, borderColor: color.divider, borderRadius: 15, padding: 10, backgroundColor: color.paper },
  searchInput: { minHeight: 46, borderWidth: 1.3, borderColor: color.ink, borderRadius: 12, paddingHorizontal: 12, color: color.ink, fontFamily: handFont, fontSize: 16, backgroundColor: color.surface },
  ingredientGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  ingredientOption: { width: '31%', minHeight: 92, borderWidth: 1.2, borderColor: color.divider, borderRadius: 13, padding: 8, alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: color.surface },
  ingredientOptionSelected: { borderWidth: 2, borderColor: color.ink },
  ingredientOptionText: { ...type.body, fontFamily: handFont, fontSize: 13, lineHeight: 17, textAlign: 'center' },
  twoCols: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  col: { flex: 1, minWidth: 135 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 42, borderWidth: 1.3, borderColor: color.ink, borderRadius: 999, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  chipActive: { backgroundColor: color.charcoal },
  chipText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  chipTextActive: { color: color.onCharcoal },
  rememberRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderTopWidth: 1, borderColor: color.divider, paddingTop: 14 },
  checkbox: { width: 24, height: 24, borderWidth: 1.5, borderColor: color.ink, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  checkboxActive: { backgroundColor: color.charcoal },
  rememberTitle: { ...type.title, fontFamily: handFont, fontSize: 16 },
  rememberText: { ...type.muted, fontFamily: handFont, fontSize: 13, lineHeight: 19, marginTop: 3 },
  primaryButton: { marginTop: 14, minHeight: 58, borderRadius: 16, backgroundColor: color.charcoal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14 },
  primaryButtonText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  errorText: { color: color.dangerInk, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 10 },
  deleteButton: { marginTop: 10, minHeight: 50, borderWidth: 1.4, borderColor: color.dangerInk, borderRadius: 15, backgroundColor: color.dangerBg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 12 },
  deleteButtonText: { color: color.dangerInk, fontFamily: handFont, fontSize: 16 },
  scanAgainButton: { marginTop: 10, minHeight: 48, borderWidth: 1.3, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  scanAgainText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.82 },
});
