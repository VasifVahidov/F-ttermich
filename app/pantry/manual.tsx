import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { FutterButton } from '@/components/FutterButton';
import { PantryDraftCard } from '@/components/PantryDraftCard';
import { createPantryBatchDraft, pantryBatchFromDraft, type PantryBatchDraft } from '@/domain/pantry/batchDraft';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { ArrowBack, Check, Search } from '@/illustrations/icons';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function PantryManualScreen() {
  const { lang, ingredients, ingredientById, addBatch, recordPantryInput } = useAppState();
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<PantryBatchDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const suggestions = useMemo(() => {
    const needle = normalize(query);
    if (!needle) return ingredients.slice().sort((a, b) => a.names[lang].one.localeCompare(b.names[lang].one, lang)).slice(0, 12);
    return ingredients
      .filter((ingredient) => [
        ingredient.names.de.one,
        ingredient.names.de.other,
        ...(ingredient.names.de.aliases ?? []),
        ingredient.names.en.one,
        ingredient.names.en.other,
      ].some((name) => normalize(name).includes(needle)))
      .sort((a, b) => a.names[lang].one.localeCompare(b.names[lang].one, lang))
      .slice(0, 20);
  }, [ingredients, query]);

  const selectIngredient = (ingredientId: string) => {
    const ingredient = ingredientById.get(ingredientId);
    if (!ingredient) return;
    setQuery(ingredient.names[lang].one);
    setDraft(createPantryBatchDraft({
      ingredientId,
      raw: ingredient.names[lang].one,
      confidence: 'exact',
    }, ingredient));
  };

  const save = async () => {
    if (!draft || saving) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await addBatch(pantryBatchFromDraft(draft, 'manual', now));
      await recordPantryInput({
        id: `intake-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        raw: query || ingredientById.get(draft.ingredientId)?.names[lang].one || draft.ingredientId,
        createdAt: now,
        ingredientIds: [draft.ingredientId],
        source: 'manual',
      });
      router.replace('/pantry');
    } finally {
      setSaving(false);
    }
  };

  const selectedIngredient = draft ? ingredientById.get(draft.ingredientId) : undefined;

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry')}>
          <ArrowBack size={25} />
        </Pressable>
        <Text style={styles.modeLabel}>{lang === 'de' ? 'Manuelle Eingabe' : 'Manual entry'}</Text>
      </View>

      <Text style={styles.title}>{lang === 'de' ? 'Zutat genau eintragen' : 'Add ingredient details'}</Text>
      <Text style={styles.subtitle}>{lang === 'de' ? 'Wähle zuerst die Zutat. Danach kannst du Menge, Lagerort und Datum bearbeiten.' : 'Choose the ingredient first. Then you can edit quantity, storage location and dates.'}</Text>

      {!draft ? (
        <>
          <View style={styles.searchBox}>
            <Search size={22} />
            <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
              value={query}
              onChangeText={setQuery}
              placeholder={lang === 'de' ? 'Zutat suchen' : 'Search ingredient'}
              placeholderTextColor={color.muted}
              autoFocus
              style={styles.searchInput}
            />
          </View>

          <View style={styles.suggestionList}>
            {suggestions.map((ingredient) => (
              <Pressable key={ingredient.id} style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]} onPress={() => selectIngredient(ingredient.id)}>
                <IngredientIllustration illustrationId={ingredient.illustrationId} name={ingredient.names[lang].one} size={44} />
                <View style={styles.suggestionCopy}>
                  <Text style={styles.suggestionTitle}>{ingredient.names[lang].one}</Text>
                  <Text style={styles.suggestionSub}>{ingredient.names[lang === 'de' ? 'en' : 'de'].one} · {ingredient.packId}</Text>
                </View>
                <Text style={styles.plus}>＋</Text>
              </Pressable>
            ))}
          </View>

          {!suggestions.length ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>{lang === 'de' ? 'Nicht in den installierten Datenpaketen' : 'Not in installed data packs'}</Text>
              <Text style={styles.emptyText}>{lang === 'de' ? 'Damit Rezepte, Haltbarkeit und Suche zuverlässig bleiben, können nur bekannte kanonische Zutaten gespeichert werden.' : 'This manual-details screen uses catalog ingredients so recipe matching and expiry rules stay reliable. Use the normal Add screen for foods the local AI needs to learn.'}</Text>
            </View>
          ) : null}
        </>
      ) : selectedIngredient ? (
        <>
          <View style={styles.changeRow}>
            <Text style={styles.changeText}>{lang === 'de' ? 'Ausgewählt:' : 'Selected:'} {selectedIngredient.names[lang].one}</Text>
            <Pressable style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]} onPress={() => { setDraft(null); setQuery(''); }}>
              <Text style={styles.changeButtonText}>{lang === 'de' ? 'Andere wählen' : 'Choose another'}</Text>
            </Pressable>
          </View>
          <PantryDraftCard draft={draft} ingredient={selectedIngredient} lang={lang} onChange={setDraft} />
          <View style={styles.actions}>
            <FutterButton variant="outline" label={lang === 'de' ? 'Abbrechen' : 'Cancel'} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry')} />
            <FutterButton
              label={saving ? (lang === 'de' ? 'Wird gespeichert …' : 'Saving …') : (lang === 'de' ? 'Zum Vorrat hinzufügen' : 'Add to pantry')}
              icon={<Check size={21} stroke={color.onCharcoal} />}
              disabled={saving}
              onPress={() => void save()}
            />
          </View>
        </>
      ) : null}
    </AppBackground>
  );
}

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').trim();
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  modeLabel: { ...type.muted, fontFamily: handFont, fontSize: 14 },
  title: { ...type.title, fontFamily: handFont, fontSize: 36, lineHeight: 42, marginTop: 18 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 5 },
  searchBox: { marginTop: 16, minHeight: 54, borderWidth: 1.5, borderColor: color.ink, borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { ...type.body, fontFamily: handFont, fontSize: 17, flex: 1, minWidth: 0, color: color.ink, paddingVertical: 12 },
  suggestionList: { gap: 8, marginTop: 12 },
  suggestion: { minHeight: 70, borderWidth: 1.2, borderColor: color.divider, borderRadius: 15, backgroundColor: color.surface, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  suggestionCopy: { flex: 1, minWidth: 0 },
  suggestionTitle: { ...type.title, fontFamily: handFont, fontSize: 18 },
  suggestionSub: { ...type.muted, fontFamily: handFont, fontSize: 13, marginTop: 2 },
  plus: { fontSize: 25, color: color.ink },
  changeRow: { marginTop: 16, marginBottom: 10, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  changeText: { ...type.body, fontFamily: handFont, fontSize: 16, fontWeight: '700' },
  changeButton: { borderWidth: 1.2, borderColor: color.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: color.surface },
  changeButtonText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  emptyCard: { marginTop: 12, borderWidth: 1.3, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 16, backgroundColor: color.surface, padding: 18 },
  emptyTitle: { ...type.title, fontFamily: handFont, fontSize: 20 },
  emptyText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 6 },
  actions: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10 },
  pressed: { opacity: 0.72 },
});
