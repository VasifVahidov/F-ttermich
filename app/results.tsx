import { useMemo, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import type { RecipeMatch } from '@/domain/matching/matcher';
import { useOfflineSearch, type TemplateSuggestion } from '@/search';
import { color } from '@/design/tokens';
import { ArrowBack, Check, Chevron, Clock } from '@/illustrations/icons';
import { DishDoodle, IngredientDoodle, PeopleIcon, PotPanIcon, TinyPotato } from '@/illustrations/ResultsArt';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

export default function ResultsScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { lang, ingredients, recipes, cookingTemplates, searchConcepts, searchModels, ingredientById, pantry, settings, taste, history } = useAppState();
  const s = stringsFor(lang);

  const searchRequest = useMemo(() => ({
    query: q ?? '',
    lang,
    ingredients,
    recipes,
    templates: cookingTemplates,
    searchConcepts,
    searchModels,
    pantry,
    settings: { allergens: settings.allergens, dietTags: settings.dietTags },
    taste,
    history,
  }), [q, lang, ingredients, recipes, cookingTemplates, searchConcepts, searchModels, pantry, settings.allergens, settings.dietTags, taste, history]);

  const { result: searchResult, loading: searchLoading, error: searchError } = useOfflineSearch(searchRequest);
  const { recipeMatches: matches, availableIds, templateSuggestions, unresolvedTerms } = searchResult;

  const queryLabel = (q ?? '').trim();
  const summary = queryLabel
    ? (lang === 'de' ? `Für „${queryLabel}“` : `For “${queryLabel}”`)
    : (lang === 'de' ? `${availableIds.length} Zutaten aus deinem Vorrat` : `${availableIds.length} pantry ingredients`);

  return (
    <AppBackground bottomNav={<AppBottomNav active="home" />}>
      <View style={[styles.header, phone && styles.headerPhone]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <ArrowBack size={22} stroke={color.onCharcoal} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>{lang === 'de' ? 'Was du kochen kannst' : 'What you can cook'}</Text>
          <Text style={styles.subtitle}>{summary}</Text>
        </View>
      </View>

      {unresolvedTerms.length > 0 ? (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>{lang === 'de' ? 'Nicht sicher erkannt' : 'Not recognized confidently'}</Text>
          <Text style={styles.noticeText}>{unresolvedTerms.join(', ')}</Text>
        </View>
      ) : null}

      {searchLoading ? (
        <Text style={styles.loadingText}>{lang === 'de' ? 'Suche lokal …' : 'Searching locally …'}</Text>
      ) : null}

      {searchError ? (
        <Text style={styles.errorText}>{lang === 'de' ? 'Die intelligente Suche konnte nicht genutzt werden. Sichere Basissuche aktiv.' : 'Smart search was unavailable. Safe basic search is active.'}</Text>
      ) : null}

      <View style={styles.sectionHead}>
        <Text style={[styles.sectionTitle, phone && styles.sectionTitlePhone]}>{lang === 'de' ? 'Beste Treffer' : 'Best matches'}</Text>
        {matches.length > 0 ? <Text style={styles.countText}>{matches.length}</Text> : null}
      </View>

      <View style={styles.cards}>
        {matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <TinyPotato size={48} />
            <View style={styles.emptyCopy}>
              <Text style={styles.emptyTitle}>{templateSuggestions.length > 0 ? (lang === 'de' ? 'Kein exaktes Rezept' : 'No exact recipe') : s.noResultsTitle}</Text>
              <Text style={styles.emptyText}>{templateSuggestions.length > 0 ? (lang === 'de' ? 'Die flexiblen Ideen unten passen trotzdem zu deinem Vorrat.' : 'The flexible ideas below can still work with your pantry.') : s.noResultsBody}</Text>
            </View>
          </View>
        ) : matches.map((match, index) => (
          <RecipeResultCard
            key={match.recipe.id}
            phone={phone}
            match={match}
            rank={index + 1}
            lang={lang}
            ingredientById={ingredientById}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: match.recipe.id } })}
          />
        ))}
      </View>

      {templateSuggestions.length > 0 ? (
        <>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, phone && styles.sectionTitlePhone]}>{lang === 'de' ? 'Flexible Ideen' : 'Flexible ideas'}</Text>
          </View>
          <Text style={styles.sectionHint}>{lang === 'de' ? 'Geprüfte Grundideen, die sich an deinen Vorrat anpassen.' : 'Verified base ideas that adapt to your pantry.'}</Text>
          <View style={styles.cards}>
            {templateSuggestions.map((suggestion, index) => (
              <TemplateResultCard
                key={suggestion.id}
                suggestion={suggestion}
                rank={index + 1}
                phone={phone}
                lang={lang}
                onPress={() => router.push({ pathname: '/idea/[id]', params: { id: suggestion.templateId, q: q ?? '' } })}
              />
            ))}
          </View>
        </>
      ) : null}
    </AppBackground>
  );
}

function RecipeResultCard({ phone, match, rank, lang, ingredientById, onPress }: {
  phone: boolean;
  match: RecipeMatch;
  rank: number;
  lang: 'de' | 'en';
  ingredientById: Map<string, { names: { de: { one: string }; en: { one: string } } }>;
  onPress: () => void;
}) {
  const recipe = match.recipe;
  const totalMin = recipe.prepMin + recipe.cookMin;
  const toolKind = recipe.tools.includes('pan') ? 'pan' : 'pot';
  const note = getNote(match, lang, ingredientById);
  const dishKind = rank === 1 ? 'riceEgg' : rank === 2 ? 'carrotRice' : rank === 3 ? 'riceOnion' : 'eggRice';
  const coverage = Math.round(match.requiredCoverage * 100);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.recipeCard, phone && styles.recipeCardPhone, pressed && styles.pressed]}>
      <View style={[styles.rank, phone && styles.rankPhone]}><Text style={styles.rankText}>{rank}</Text></View>
      <View style={[styles.dishArt, phone && styles.dishArtPhone]}><DishDoodle kind={dishKind} size={phone ? 66 : 80} /></View>
      <View style={styles.recipeCopy}>
        <Text numberOfLines={2} style={[styles.recipeTitle, phone && styles.recipeTitlePhone]}>{recipe.title[lang]}</Text>
        <View style={styles.recipeMeta}>
          <Meta icon={<Clock size={16} />} text={`${totalMin} min`} />
          <Meta icon={<PeopleIcon size={16} />} text={`${recipe.baseServings}`} />
          <Meta icon={<PotPanIcon kind={toolKind} size={16} />} text={toolKind === 'pan' ? (lang === 'de' ? 'Pfanne' : 'Pan') : (lang === 'de' ? 'Topf' : 'Pot')} />
        </View>
        <View style={styles.noteRow}>
          {note.warn ? <Text style={styles.warn}>△</Text> : <Check size={15} />}
          <Text numberOfLines={1} style={styles.noteText}>{note.text}</Text>
        </View>
      </View>
      <View style={styles.coveragePill}>
        <Text style={styles.coverageValue}>{coverage}%</Text>
        <Text style={styles.coverageLabel}>{lang === 'de' ? 'da' : 'have'}</Text>
      </View>
      <Chevron size={18} />
    </Pressable>
  );
}

function TemplateResultCard({ suggestion, rank, phone, lang, onPress }: { suggestion: TemplateSuggestion; rank: number; phone: boolean; lang: 'de' | 'en'; onPress: () => void }) {
  const totalMin = suggestion.prepMin + suggestion.cookMin;
  const toolKind = suggestion.tools.includes('pan') ? 'pan' : 'pot';
  const dishKinds = ['carrotRice', 'riceOnion', 'eggRice', 'riceEgg'] as const;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.recipeCard, styles.templateCard, phone && styles.recipeCardPhone, pressed && styles.pressed]}>
      <View style={[styles.rank, styles.templateRank, phone && styles.rankPhone]}><Text style={styles.rankText}>{rank}</Text></View>
      <View style={[styles.dishArt, phone && styles.dishArtPhone]}><DishDoodle kind={dishKinds[(rank - 1) % dishKinds.length]} size={phone ? 64 : 78} /></View>
      <View style={styles.recipeCopy}>
        <Text numberOfLines={2} style={[styles.recipeTitle, phone && styles.recipeTitlePhone]}>{suggestion.title}</Text>
        <Text numberOfLines={2} style={styles.templateDescription}>{suggestion.description}</Text>
        <View style={styles.recipeMeta}>
          <Meta icon={<Clock size={16} />} text={`${totalMin} min`} />
          <Meta icon={<PotPanIcon kind={toolKind} size={16} />} text={toolKind === 'pan' ? (lang === 'de' ? 'Pfanne' : 'Pan') : (lang === 'de' ? 'Topf' : 'Pot')} />
          <Meta icon={<IngredientDoodle kind={ingredientKind(suggestion.ingredientIds[0] ?? 'carrot')} size={16} />} text={`${suggestion.ingredientIds.length}`} />
        </View>
      </View>
      <Chevron size={18} />
    </Pressable>
  );
}

function Meta({ icon, text }: { icon: ReactNode; text: string }) {
  return <View style={styles.metaItem}>{icon}<Text style={styles.metaText}>{text}</Text></View>;
}

function ingredientKind(id: string) {
  if (id.includes('noodle') || id.includes('pasta') || id.includes('spaghetti')) return 'noodles';
  if (id.includes('rice')) return 'rice';
  if (id.includes('onion')) return 'onion';
  if (id.includes('carrot')) return 'carrot';
  if (id.includes('garlic')) return 'garlic';
  if (id.includes('egg')) return 'egg';
  if (id.includes('oil')) return 'oil';
  if (id.includes('salt')) return 'salt';
  return id;
}

function getNote(match: RecipeMatch, lang: 'de' | 'en', ingredientById: Map<string, { names: { de: { one: string }; en: { one: string } } }>) {
  if (match.missingRequired.length === 0 && match.missingButSubstitutable.length === 0) {
    return { text: lang === 'de' ? 'Alles Wichtige ist da' : 'You have all essentials', warn: false };
  }
  const id = match.missingRequired[0] ?? match.missingButSubstitutable[0];
  const name = ingredientById.get(id)?.names[lang]?.one ?? id;
  return { text: lang === 'de' ? `Fehlt: ${name}` : `Missing: ${name}`, warn: true };
}

const styles = StyleSheet.create({
  header: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  headerPhone: { minHeight: 76 },
  backButton: { width: 46, height: 46, borderRadius: 14, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { color: color.ink, fontSize: 29, lineHeight: 34, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 23, lineHeight: 27 },
  subtitle: { color: color.muted, fontSize: 13.5, lineHeight: 18, fontFamily: handFont, marginTop: 3 },
  noticeCard: { borderWidth: 1.2, borderColor: color.divider, borderRadius: 13, backgroundColor: color.paper, padding: 11, marginBottom: 8 },
  noticeTitle: { color: color.ink, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  noticeText: { color: color.muted, fontSize: 12, lineHeight: 16, fontFamily: handFont, marginTop: 2 },
  loadingText: { color: color.muted, fontSize: 12, fontFamily: handFont, marginBottom: 7 },
  errorText: { color: color.dangerInk, fontSize: 11.5, lineHeight: 16, fontFamily: handFont, marginBottom: 7 },
  sectionHead: { marginTop: 14, marginBottom: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: color.ink, fontSize: 24, lineHeight: 29, fontWeight: '700', fontFamily: handFont },
  sectionTitlePhone: { fontSize: 20, lineHeight: 24 },
  countText: { color: color.muted, fontSize: 13, fontFamily: handFont },
  sectionHint: { color: color.muted, fontSize: 12.5, lineHeight: 17, fontFamily: handFont, marginTop: -5, marginBottom: 9 },
  cards: { gap: 10 },
  emptyCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  emptyCopy: { flex: 1 },
  emptyTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  emptyText: { color: color.ink, fontSize: 13, lineHeight: 18, fontFamily: handFont, marginTop: 3 },
  recipeCard: { minHeight: 112, borderWidth: 1.5, borderColor: color.ink, borderRadius: 17, backgroundColor: color.surface, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 9, position: 'relative' },
  recipeCardPhone: { minHeight: 106, padding: 9, gap: 7 },
  templateCard: { borderStyle: 'dashed' },
  rank: { position: 'absolute', left: 8, top: 8, width: 25, height: 25, borderRadius: 8, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  templateRank: { backgroundColor: color.surface, borderWidth: 1.3, borderColor: color.ink },
  rankPhone: { width: 23, height: 23 },
  rankText: { color: color.onCharcoal, fontSize: 13, fontWeight: '700' },
  dishArt: { width: 78, alignItems: 'center', paddingTop: 7 },
  dishArtPhone: { width: 65 },
  recipeCopy: { flex: 1, minWidth: 0 },
  recipeTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  recipeTitlePhone: { fontSize: 15.5, lineHeight: 19 },
  recipeMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 7 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: color.ink, fontSize: 11, fontFamily: handFont },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 7 },
  warn: { color: color.ink, fontSize: 14, fontWeight: '700' },
  noteText: { color: color.ink, fontSize: 11.5, lineHeight: 15, fontFamily: handFont, flex: 1 },
  coveragePill: { minWidth: 47, paddingHorizontal: 7, paddingVertical: 6, borderWidth: 1.2, borderColor: color.divider, borderRadius: 11, alignItems: 'center', backgroundColor: color.paper },
  coverageValue: { color: color.ink, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  coverageLabel: { color: color.muted, fontSize: 9.5, fontFamily: handFont, marginTop: 1 },
  templateDescription: { color: color.muted, fontSize: 11.5, lineHeight: 15, fontFamily: handFont, marginTop: 2 },
  pressed: { opacity: 0.76 },
});
