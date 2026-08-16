import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Check, Plus } from '@/illustrations/icons';
import { recognizePantryPhoto, type VisionFoodCandidate } from '@/ai';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

export default function PhotoReviewScreen() {
  const params = useLocalSearchParams<{ uri?: string | string[] }>();
  const imageUri = Array.isArray(params.uri) ? params.uri[0] : params.uri;
  const { lang, ingredients, addBatch } = useAppState();
  const [foods, setFoods] = useState<VisionFoodCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!imageUri) { setError(lang === 'de' ? 'Kein Foto gefunden.' : 'No photo found.'); setLoading(false); return; }
    setLoading(true); setError(null);
    try { setFoods(await recognizePantryPhoto(imageUri, ingredients, lang)); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { void run(); }, [imageUri]);

  const selectedCount = useMemo(() => foods.filter((food) => food.selected).length, [foods]);
  const patch = (id: string, next: Partial<VisionFoodCandidate>) => setFoods((current) => current.map((food) => food.id === id ? { ...food, ...next } : food));

  const confirm = async () => {
    const selected = foods.filter((food) => food.selected);
    if (!selected.length) return;
    setSaving(true); setError(null);
    const now = new Date().toISOString();
    try {
      for (let i = 0; i < selected.length; i += 1) {
        const food = selected[i];
        await addBatch({
          id: `photo-${Date.now()}-${i}`,
          ingredientId: food.ingredientId,
          customIngredient: food.customIngredient,
          quantity: food.quantity,
          unit: food.unit,
          location: food.location,
          source: 'photographed',
          createdAt: now,
          updatedAt: now,
        });
      }
      router.replace('/pantry');
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); setSaving(false); }
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.back, pressed && styles.pressed]} onPress={() => router.back()}><ArrowBack size={25} /></Pressable>
        <Text style={styles.local}>{lang === 'de' ? 'Lokal erkannt · bitte prüfen' : 'Recognized locally · review first'}</Text>
      </View>

      <Text style={styles.title}>{lang === 'de' ? 'Was ist auf dem Foto?' : 'What is in the photo?'}</Text>
      <Text style={styles.subtitle}>{lang === 'de' ? 'Wähle nur die Dinge aus, die wirklich stimmen. Mengen sind optional und können später ergänzt werden.' : 'Keep only the items that are actually correct. Quantities are optional and can be filled in later.'}</Text>

      {imageUri ? <Image source={{ uri: imageUri }} style={styles.photo} resizeMode="cover" /> : null}

      {loading ? (
        <View style={styles.loading}><ActivityIndicator size="large" /><Text style={styles.loadingTitle}>{lang === 'de' ? 'Lebensmittel werden erkannt …' : 'Recognizing foods …'}</Text><Text style={styles.loadingText}>{lang === 'de' ? 'Das Bild verlässt dein Handy nicht.' : 'The image never leaves your phone.'}</Text></View>
      ) : error ? (
        <View style={styles.errorCard}><Text style={styles.errorTitle}>{lang === 'de' ? 'Erkennung nicht abgeschlossen' : 'Recognition did not finish'}</Text><Text style={styles.error}>{error}</Text><Pressable style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]} onPress={() => void run()}><Text style={styles.outlineText}>{lang === 'de' ? 'Nochmal versuchen' : 'Try again'}</Text></Pressable></View>
      ) : foods.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyTitle}>{lang === 'de' ? 'Keine sicheren Lebensmittel erkannt.' : 'No confident foods detected.'}</Text><Text style={styles.emptyText}>{lang === 'de' ? 'Mach ein neues Foto mit besserem Licht und weniger verdeckten Lebensmitteln.' : 'Take another photo with better light and less overlap.'}</Text></View>
      ) : (
        <View style={styles.list}>
          {foods.map((food) => <FoodRow key={food.id} food={food} lang={lang} onPatch={(next) => patch(food.id, next)} />)}
        </View>
      )}

      {!loading && foods.length ? (
        <>
          <Pressable style={({ pressed }) => [styles.addManual, pressed && styles.pressed]} onPress={() => router.push('/pantry/add')}><Plus size={18} /><Text style={styles.addManualText}>{lang === 'de' ? 'Fehlendes Lebensmittel manuell hinzufügen' : 'Add a missing food manually'}</Text></Pressable>
          <Pressable disabled={!selectedCount || saving} style={({ pressed }) => [styles.primary, (!selectedCount || saving) && styles.disabled, pressed && styles.pressed]} onPress={() => void confirm()}>
            {saving ? <ActivityIndicator color={color.onCharcoal} /> : <Check size={22} stroke={color.onCharcoal} />}
            <Text style={styles.primaryText}>{saving ? (lang === 'de' ? 'Wird gespeichert …' : 'Saving …') : (lang === 'de' ? `${selectedCount} hinzufügen` : `Add ${selectedCount}`)}</Text>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.retake, pressed && styles.pressed]} onPress={() => router.replace('/pantry/photo-scan')}><Text style={styles.retakeText}>{lang === 'de' ? 'Neues Foto aufnehmen' : 'Take another photo'}</Text></Pressable>
        </>
      ) : null}
    </AppBackground>
  );
}

function FoodRow({ food, lang, onPatch }: { food: VisionFoodCandidate; lang: 'de' | 'en'; onPatch: (next: Partial<VisionFoodCandidate>) => void }) {
  const percent = Math.round(food.confidence * 100);
  return (
    <View style={[styles.row, !food.selected && styles.rowOff]}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: food.selected }} style={[styles.check, food.selected && styles.checkOn]} onPress={() => onPatch({ selected: !food.selected })}>{food.selected ? <Check size={18} stroke={color.onCharcoal} /> : null}</Pressable>
      <View style={styles.rowMain}>
        <View style={styles.rowTitleLine}><Text style={styles.foodName}>{food.name}</Text><Text style={styles.confidence}>{percent}%</Text></View>
        <Text style={styles.meta}>{locationLabel(food.location, lang)} · {food.customIngredient ? (lang === 'de' ? 'lokal gelernt' : 'learned locally') : (lang === 'de' ? 'Katalog' : 'catalog')}</Text>
        <View style={styles.quantityRow}>
          <TextInput
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={food.quantity == null ? '' : String(food.quantity)}
            onChangeText={(value) => { const n = Number(value.replace(',', '.')); onPatch({ quantity: value.trim() && Number.isFinite(n) && n > 0 ? n : undefined }); }}
            keyboardType="decimal-pad"
            placeholder={lang === 'de' ? 'Menge optional' : 'Quantity optional'}
            placeholderTextColor={color.muted}
            style={styles.quantityInput}
          />
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={food.unit ?? ''} onChangeText={(unit) => onPatch({ unit: unit.trim() || undefined })} placeholder={lang === 'de' ? 'Stück / g / ml' : 'pcs / g / ml'} placeholderTextColor={color.muted} style={styles.unitInput} />
        </View>
      </View>
    </View>
  );
}

function locationLabel(location: VisionFoodCandidate['location'], lang: 'de' | 'en') {
  const labels = { fridge: ['Kühlschrank','Fridge'], freezer: ['Gefrierfach','Freezer'], pantry: ['Vorrat','Pantry'], counter: ['Arbeitsplatte','Counter'], cellar: ['Keller','Cellar'] } as const;
  return labels[location][lang === 'de' ? 0 : 1];
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, back: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }, local: { ...type.muted, fontFamily: handFont, fontSize: 13 },
  title: { ...type.title, fontFamily: handFont, fontSize: 34, lineHeight: 40, marginTop: 14 }, subtitle: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginTop: 6 },
  photo: { width: '100%', height: 250, borderRadius: 20, marginTop: 16, backgroundColor: color.charcoal },
  loading: { minHeight: 190, alignItems: 'center', justifyContent: 'center', padding: 22 }, loadingTitle: { ...type.title, fontFamily: handFont, fontSize: 20, marginTop: 12 }, loadingText: { ...type.muted, fontFamily: handFont, marginTop: 5 },
  list: { gap: 10, marginTop: 15 }, row: { borderWidth: 1.4, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 13, flexDirection: 'row', gap: 12 }, rowOff: { opacity: 0.58 }, check: { width: 32, height: 32, borderWidth: 1.5, borderColor: color.ink, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, checkOn: { backgroundColor: color.charcoal }, rowMain: { flex: 1, minWidth: 0 }, rowTitleLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 }, foodName: { ...type.title, fontFamily: handFont, fontSize: 20, flex: 1 }, confidence: { ...type.muted, fontFamily: handFont, fontSize: 13 }, meta: { ...type.muted, fontFamily: handFont, fontSize: 13, marginTop: 3 },
  quantityRow: { flexDirection: 'row', gap: 8, marginTop: 10 }, quantityInput: { flex: 1, minHeight: 44, borderWidth: 1.2, borderColor: color.divider, borderRadius: 12, paddingHorizontal: 11, color: color.ink, fontFamily: handFont }, unitInput: { flex: 1, minHeight: 44, borderWidth: 1.2, borderColor: color.divider, borderRadius: 12, paddingHorizontal: 11, color: color.ink, fontFamily: handFont },
  addManual: { minHeight: 48, marginTop: 14, borderWidth: 1.3, borderColor: color.divider, borderRadius: 14, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }, addManualText: { ...type.body, fontFamily: handFont, fontSize: 15 },
  primary: { minHeight: 58, marginTop: 12, borderRadius: 18, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }, primaryText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 19, fontWeight: '700' }, retake: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 7 }, retakeText: { ...type.body, fontFamily: handFont, fontSize: 15, textDecorationLine: 'underline' },
  errorCard: { marginTop: 14, borderWidth: 1.4, borderColor: color.dangerInk, borderRadius: 18, backgroundColor: color.surface, padding: 16 }, errorTitle: { ...type.title, fontFamily: handFont, fontSize: 19 }, error: { color: color.dangerInk, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 6 }, outlineButton: { minHeight: 46, borderWidth: 1.3, borderColor: color.ink, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 12 }, outlineText: { ...type.body, fontFamily: handFont, fontWeight: '700' },
  empty: { marginTop: 14, borderWidth: 1.3, borderColor: color.divider, borderRadius: 18, padding: 18, backgroundColor: color.surface }, emptyTitle: { ...type.title, fontFamily: handFont, fontSize: 19 }, emptyText: { ...type.body, fontFamily: handFont, fontSize: 14, lineHeight: 21, marginTop: 5 }, disabled: { opacity: 0.42 }, pressed: { opacity: 0.76 },
});
