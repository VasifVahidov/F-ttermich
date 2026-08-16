import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { ArrowBack, Chevron, Search } from '@/illustrations/icons';
import type { IngredientCategory } from '@/domain/types';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

const CATEGORIES: Array<{ id: IngredientCategory | 'all'; de: string; en: string }> = [
  { id: 'all', de: 'Alle', en: 'All' },
  { id: 'vegetable', de: 'Gemüse', en: 'Vegetables' },
  { id: 'fruit', de: 'Obst', en: 'Fruit' },
  { id: 'dairy', de: 'Milchprodukte', en: 'Dairy' },
  { id: 'protein', de: 'Protein', en: 'Protein' },
  { id: 'grain', de: 'Getreide', en: 'Grains' },
  { id: 'spice', de: 'Gewürze', en: 'Spices' },
  { id: 'other', de: 'Sonstiges', en: 'Other' },
];

export default function PantryIngredientSelectScreen() {
  const { lang, ingredients, contentPacks } = useAppState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const needle = normalize(query);
    return ingredients
      .filter((ingredient) => category === 'all' || ingredient.category === category)
      .filter((ingredient) => {
        if (!needle) return true;
        const names = [
          ingredient.names.de.one,
          ingredient.names.de.other,
          ...(ingredient.names.de.aliases ?? []),
          ingredient.names.en.one,
          ingredient.names.en.other,
          ...(ingredient.names.en.aliases ?? []),
        ];
        return names.some((name) => normalize(name).includes(needle));
      })
      .sort((a, b) => a.names[lang].one.localeCompare(b.names[lang].one, lang));
  }, [ingredients, query, category, lang]);

  const choose = (ingredientId: string) => {
    const ingredient = ingredients.find((item) => item.id === ingredientId);
    if (!ingredient) return;
    router.push({
      pathname: '/pantry/review',
      params: { q: ingredient.names[lang].one, source: 'selected' },
    });
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry/add')}>
          <ArrowBack size={25} />
        </Pressable>
        <Text style={styles.packCount}>{contentPacks.length} {lang === 'de' ? 'aktive Datenpakete' : 'active data packs'}</Text>
      </View>

      <Text style={styles.title}>{lang === 'de' ? 'Zutat auswählen' : 'Choose ingredient'}</Text>
      <Text style={styles.subtitle}>{lang === 'de' ? 'Die Liste kommt aus deinen installierten Offline-Paketen.' : 'This list comes from your installed offline packs.'}</Text>

      <View style={styles.searchBox}>
        <Search size={22} />
        <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
          value={query}
          onChangeText={setQuery}
          placeholder={lang === 'de' ? 'Zutat oder anderes Wort suchen' : 'Search ingredient or keyword'}
          placeholderTextColor={color.muted}
          autoFocus
          returnKeyType="search"
          style={styles.searchInput}
        />
      </View>

      <View style={styles.categoryRow}>
        {CATEGORIES.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: category === item.id }}
            style={({ pressed }) => [styles.categoryChip, category === item.id && styles.categoryChipActive, pressed && styles.pressed]}
            onPress={() => setCategory(item.id)}
          >
            <Text style={[styles.categoryText, category === item.id && styles.categoryTextActive]}>{item[lang]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{filtered.length} {lang === 'de' ? 'Zutaten' : 'ingredients'}</Text>
        {query ? <Text style={styles.resultHint}>{lang === 'de' ? 'für' : 'for'} „{query}“</Text> : null}
      </View>

      <View style={styles.list}>
        {filtered.map((ingredient) => (
          <Pressable key={ingredient.id} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={() => choose(ingredient.id)}>
            <View style={styles.artBox}>
              <IngredientIllustration illustrationId={ingredient.illustrationId} name={ingredient.names[lang].one} size={48} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{ingredient.names[lang].one}</Text>
              <Text style={styles.rowSub}>{categoryLabel(ingredient.category, lang)} · {ingredient.packId}</Text>
            </View>
            <Chevron size={21} />
          </Pressable>
        ))}
      </View>

      {!filtered.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{lang === 'de' ? 'Keine passende Zutat gefunden' : 'No matching ingredient found'}</Text>
          <Text style={styles.emptyText}>{lang === 'de' ? 'Prüfe die Schreibweise oder nutze die lokale KI im normalen Hinzufügen-Flow.' : 'Check the spelling or use local AI in the normal Add flow.'}</Text>
        </View>
      ) : null}
    </AppBackground>
  );
}

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').trim();
}

function categoryLabel(category: IngredientCategory, lang: 'de' | 'en'): string {
  const de: Record<IngredientCategory, string> = { vegetable: 'Gemüse', fruit: 'Obst', herb: 'Kräuter', protein: 'Protein', dairy: 'Milchprodukt', grain: 'Getreide', canned: 'Konserve', oil: 'Öl', sauce: 'Sauce', spice: 'Gewürz', baking: 'Backen', other: 'Sonstiges' };
  const en: Record<IngredientCategory, string> = { vegetable: 'Vegetable', fruit: 'Fruit', herb: 'Herb', protein: 'Protein', dairy: 'Dairy', grain: 'Grain', canned: 'Canned', oil: 'Oil', sauce: 'Sauce', spice: 'Spice', baking: 'Baking', other: 'Other' };
  return (lang === 'de' ? de : en)[category];
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  packCount: { ...type.muted, fontFamily: handFont, fontSize: 13, flexShrink: 1, textAlign: 'right' },
  title: { ...type.title, fontFamily: handFont, fontSize: 36, lineHeight: 42, marginTop: 18 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 5 },
  searchBox: { marginTop: 16, minHeight: 54, borderWidth: 1.5, borderColor: color.ink, borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { ...type.body, fontFamily: handFont, fontSize: 17, flex: 1, minWidth: 0, color: color.ink, paddingVertical: 12 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 13 },
  categoryChip: { minHeight: 38, justifyContent: 'center', borderWidth: 1.2, borderColor: color.divider, borderRadius: 999, paddingHorizontal: 12, backgroundColor: color.surface },
  categoryChipActive: { backgroundColor: color.charcoal, borderColor: color.charcoal },
  categoryText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  categoryTextActive: { color: color.onCharcoal, fontWeight: '700' },
  resultHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 20, marginBottom: 8 },
  resultCount: { ...type.title, fontFamily: handFont, fontSize: 22 },
  resultHint: { ...type.muted, fontFamily: handFont, fontSize: 14 },
  list: { gap: 9 },
  row: { minHeight: 76, borderWidth: 1.3, borderColor: color.divider, borderRadius: 16, backgroundColor: color.surface, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowPressed: { opacity: 0.72, borderColor: color.ink },
  artBox: { width: 56, height: 56, borderRadius: 14, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { ...type.title, fontFamily: handFont, fontSize: 19, lineHeight: 24 },
  rowSub: { ...type.muted, fontFamily: handFont, fontSize: 13, lineHeight: 18, marginTop: 3 },
  emptyCard: { borderWidth: 1.3, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 16, backgroundColor: color.surface, padding: 18, marginTop: 8 },
  emptyTitle: { ...type.title, fontFamily: handFont, fontSize: 20 },
  emptyText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 6 },
  pressed: { opacity: 0.72 },
});
