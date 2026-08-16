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
    lang,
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
        productName: lookup.product.name[lang],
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
  }, [lookup, lang]);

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
      setError(lang === 'de' ? 'Bitte zuerst eine Zutat auswählen.' : 'Choose an ingredient first.');
      setShowPicker(true);
      return;
    }
    const parsedQuantity = quantity.trim() ? Number(quantity.replace(',', '.')) : undefined;
    if (parsedQuantity !== undefined && (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0)) {
      setError(lang === 'de' ? 'Die Menge muss eine positive Zahl sein.' : 'Quantity must be a positive number.');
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
          productName: productName.trim() || selectedIngredient.names[lang].one,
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
      setError(saveError instanceof Error ? saveError.message : (lang === 'de' ? 'Speichern fehlgeschlagen.' : 'Could not save.'));
    } finally {
      setSaving(false);
    }
  };

  if (lookup.status === 'invalid') {
    return (
      <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
        <View style={styles.topBar}>
          <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry/scan')}><ArrowBack size={25} /></Pressable>
        </View>
        <Text style={styles.title}>{lang === 'de' ? 'Ungültiger Barcode' : 'Invalid barcode'}</Text>
        <Text style={styles.subtitle}>{lang === 'de' ? 'Der eingelesene Code hat keine gültige GTIN-Prüfziffer. Bitte scanne erneut oder gib ihn manuell ein.' : 'The scanned code does not have a valid GTIN check digit. Scan again or enter it manually.'}</Text>
        <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={() => router.replace('/pantry/scan')}>
          <Text style={styles.primaryButtonText}>{lang === 'de' ? 'Erneut scannen' : 'Scan again'}</Text>
        </Pressable>
      </AppBackground>
    );
  }

  const sourceLabel = lookup.status === 'user'
    ? (lang === 'de' ? 'Eigene lokale Zuordnung' : 'Your local mapping')
    : lookup.status === 'pack'
      ? (lang === 'de' ? 'Offline-Paket erkannt' : 'Found in offline pack')
      : (lang === 'de' ? 'Noch nicht im Katalog' : 'Not in catalog yet');

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry/scan')}>
          <ArrowBack size={25} />
        </Pressable>
        <View style={styles.sourceBadge}><Text style={styles.sourceBadgeText}>{sourceLabel}</Text></View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.title}>{lookup.status === 'unknown' ? (lang === 'de' ? 'Produkt zuordnen' : 'Map product') : (lang === 'de' ? 'Produkt prüfen' : 'Review product')}</Text>
          <Text style={styles.subtitle}>{lang === 'de' ? 'Nichts wird automatisch gespeichert. Prüfe Produkt, Zutat und Menge.' : 'Nothing is saved automatically. Review the product, ingredient and quantity.'}</Text>
        </View>
        <ProductBoxArt width={116} />
      </View>

      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Barcode</Text>
        <Text style={styles.codeValue}>{formatBarcode(code)}</Text>
      </View>

      <View style={styles.formCard}>
        <Field label={lang === 'de' ? 'Produktname' : 'Product name'}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={productName} onChangeText={setProductName} placeholder={lang === 'de' ? 'z. B. Vollmilch' : 'e.g. whole milk'} placeholderTextColor={color.muted} style={styles.input} />
        </Field>
        <Field label={lang === 'de' ? 'Marke (optional)' : 'Brand (optional)'}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={brand} onChangeText={setBrand} placeholder={lang === 'de' ? 'Marke' : 'Brand'} placeholderTextColor={color.muted} style={styles.input} />
        </Field>

        <View style={styles.ingredientHeader}>
          <Text style={styles.fieldLabel}>{lang === 'de' ? 'Zutat' : 'Ingredient'}</Text>
          {selectedIngredient ? (
            <Pressable style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]} onPress={() => setShowPicker((value) => !value)}>
              <Text style={styles.changeButtonText}>{showPicker ? 'Auswahl schließen' : 'Ändern'}</Text>
            </Pressable>
          ) : null}
        </View>

        {selectedIngredient ? (
          <View style={styles.selectedCard}>
            <IngredientIllustration illustrationId={selectedIngredient.illustrationId} name={selectedIngredient.names[lang].one} size={54} />
            <View style={{ flex: 1 }}>
              <Text style={styles.selectedTitle}>{selectedIngredient.names[lang].one}</Text>
              <Text style={styles.selectedMeta}>{selectedIngredient.category} · {locationLabel(location ?? selectedIngredient.defaultLocation, lang)}</Text>
            </View>
            <Check size={22} />
          </View>
        ) : null}

        {showPicker ? (
          <View style={styles.pickerBox}>
            <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={ingredientQuery} onChangeText={setIngredientQuery} placeholder={lang === 'de' ? 'Zutat suchen …' : 'Search ingredient …'} placeholderTextColor={color.muted} style={styles.searchInput} />
            <View style={styles.ingredientGrid}>
              {filteredIngredients.map((ingredient) => (
                <Pressable
                  key={ingredient.id}
                  style={({ pressed }) => [styles.ingredientOption, ingredient.id === ingredientId && styles.ingredientOptionSelected, pressed && styles.pressed]}
                  onPress={() => {
                    setIngredientId(ingredient.id);
                    setLocation((current) => current ?? ingredient.defaultLocation);
                    if (!productName.trim()) setProductName(ingredient.names[lang].one);
                    setShowPicker(false);
                  }}
                >
                  <IngredientIllustration illustrationId={ingredient.illustrationId} name={ingredient.names[lang].one} size={38} />
                  <Text style={styles.ingredientOptionText} numberOfLines={2}>{ingredient.names[lang].one}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.twoCols}>
          <View style={styles.col}>
            <Field label={lang === 'de' ? 'Menge' : 'Quantity'}>
              <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" placeholder={lang === 'de' ? 'z. B. 500' : 'e.g. 500'} placeholderTextColor={color.muted} style={styles.input} />
            </Field>
          </View>
          <View style={styles.col}>
            <Field label={lang === 'de' ? 'Einheit' : 'Unit'}>
              <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={unit} onChangeText={setUnit} placeholder={lang === 'de' ? 'g, ml, Stück …' : 'g, ml, pcs …'} placeholderTextColor={color.muted} style={styles.input} />
            </Field>
          </View>
        </View>

        <Text style={styles.fieldLabel}>{lang === 'de' ? 'Lagerort' : 'Storage'}</Text>
        <View style={styles.chipRow}>
          {LOCATIONS.map((item) => (
            <Pressable key={item} style={({ pressed }) => [styles.chip, location === item && styles.chipActive, pressed && styles.pressed]} onPress={() => setLocation(item)}>
              <Text style={[styles.chipText, location === item && styles.chipTextActive]}>{locationLabel(item, lang)}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={({ pressed }) => [styles.rememberRow, pressed && styles.pressed]} onPress={() => setRemember((value) => !value)}>
          <View style={[styles.checkbox, remember && styles.checkboxActive]}>{remember ? <Check size={15} stroke={color.onCharcoal} /> : null}</View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rememberTitle}>{lang === 'de' ? 'Zuordnung auf diesem Gerät merken' : 'Remember mapping on this device'}</Text>
            <Text style={styles.rememberText}>{lang === 'de' ? 'Beim nächsten Scan wird sie direkt vorgeschlagen. Keine Cloud-Synchronisierung.' : 'It will be suggested automatically next time. No cloud sync.'}</Text>
          </View>
        </Pressable>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable disabled={saving} style={({ pressed }) => [styles.primaryButton, saving && styles.disabled, pressed && styles.pressed]} onPress={() => void save()}>
        <Check size={23} stroke={color.onCharcoal} />
        <Text style={styles.primaryButtonText}>{saving ? (lang === 'de' ? 'Speichern …' : 'Saving …') : (lang === 'de' ? 'Prüfen & zum Vorrat hinzufügen' : 'Review & add to pantry')}</Text>
      </Pressable>

      {lookup.status === 'user' ? (
        <Pressable style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]} onPress={() => void removeBarcodeMapping(code)}>
          <Trash size={19} stroke={color.dangerInk} />
          <Text style={styles.deleteButtonText}>{lang === 'de' ? 'Eigene Barcode-Zuordnung löschen' : 'Delete my barcode mapping'}</Text>
        </Pressable>
      ) : null}

      <Pressable style={({ pressed }) => [styles.scanAgainButton, pressed && styles.pressed]} onPress={() => router.replace('/pantry/scan')}>
        <Text style={styles.scanAgainText}>{lang === 'de' ? 'Anderen Barcode scannen' : 'Scan another barcode'}</Text>
        <Chevron size={18} />
      </Pressable>
    </AppBackground>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text>{children}</View>;
}

function locationLabel(location: StorageLocation | undefined, lang: 'de' | 'en') {
  switch (location) {
    case 'fridge': return lang === 'de' ? 'Kühlschrank' : 'Fridge';
    case 'freezer': return lang === 'de' ? 'Gefrierfach' : 'Freezer';
    case 'pantry': return lang === 'de' ? 'Vorratsschrank' : 'Pantry';
    case 'counter': return lang === 'de' ? 'Arbeitsfläche' : 'Counter';
    case 'cellar': return lang === 'de' ? 'Keller' : 'Cellar';
    default: return lang === 'de' ? 'Nicht festgelegt' : 'Not set';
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
