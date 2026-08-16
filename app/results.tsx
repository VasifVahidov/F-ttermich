import { useMemo, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import type { RecipeMatch } from '@/domain/matching/matcher';
import { useOfflineSearch, type TemplateSuggestion } from '@/search';
import { color } from '@/design/tokens';
import { ArrowBack, Check, Chevron, Clock } from '@/illustrations/icons';
import { BookmarkIcon, DishDoodle, FilterIcon, IngredientDoodle, MoreTileIcon, PeopleIcon, PotPanIcon, ResultsHero, TinyPotato } from '@/illustrations/ResultsArt';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });
const FILTERS = ['Alle', 'Schnell', 'Ein Topf', 'Vegetarisch', '< 30 Min.', 'Günstig'];

export default function ResultsScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const tablet = width < 850;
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

  const {
    recipeMatches: matches,
    availableIds,
    templateSuggestions,
    unresolvedTerms,
    semanticMatches,
    searchMode,
  } = searchResult;

  return (
    <AppBackground>
      <View style={[styles.header, phone && styles.headerPhone]}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <ArrowBack size={phone ? 22 : 25} stroke={color.onCharcoal} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>Ideen für dich</Text>
          <Text style={[styles.subtitle, phone && styles.subtitlePhone]}>Basierend auf deinem Vorrat</Text>
        </View>
        <ResultsHero width={phone ? 112 : tablet ? 145 : 180} />
      </View>

      <View style={styles.filterRow}>
        <Pressable style={({ pressed }) => [styles.filterSquare, phone && styles.filterSquarePhone, pressed && styles.pressed]}><FilterIcon size={phone ? 21 : 24} /></Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroller}>
          {FILTERS.map((filter, index) => (
            <Pressable key={filter} style={({ pressed }) => [styles.filterChip, phone && styles.filterChipPhone, index === 0 && styles.filterChipActive, pressed && styles.pressed]}>
              <Text style={[styles.filterText, phone && styles.filterTextPhone, index === 0 && styles.filterTextActive]}>{filter}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.ingredientsCard}>
        <View style={styles.ingredientsHeader}><Text style={[styles.sectionTitle, phone && styles.sectionTitlePhone]}>Deine Zutaten ({availableIds.length})</Text><Chevron size={17} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ingredientsScroller}>
          {availableIds.slice(0, 8).map((id) => {
            const ingredient = ingredientById.get(id);
            const label = ingredient?.names[lang]?.one ?? id;
            return (
              <View key={id} style={styles.ingredientItem}>
                <IngredientDoodle kind={ingredientKind(id)} size={phone ? 44 : 52} />
                <Text numberOfLines={1} style={[styles.ingredientLabel, phone && styles.ingredientLabelPhone]}>{label}</Text>
              </View>
            );
          })}
          {availableIds.length > 8 ? <View style={styles.ingredientItem}><MoreTileIcon size={phone ? 44 : 52} /><Text style={styles.ingredientLabel}>Mehr</Text></View> : null}
        </ScrollView>
      </View>

      {unresolvedTerms.length > 0 ? (
        <View style={styles.unresolvedCard}>
          <Text style={styles.unresolvedTitle}>Noch nicht sicher erkannt</Text>
          <Text style={styles.unresolvedText}>{unresolvedTerms.join(', ')} – diese Wörter werden nicht stillschweigend als Lebensmittel behandelt.</Text>
        </View>
      ) : null}

      {semanticMatches.length > 0 ? (
        <View style={styles.semanticCard}>
          <View style={styles.semanticHeader}>
            <Text style={styles.semanticTitle}>Offline verstanden</Text>
            <Text style={styles.semanticMode}>{searchLoading ? 'prüft …' : searchModeLabel(searchMode)}</Text>
          </View>
          <View style={styles.semanticChips}>
            {semanticMatches.map((match) => (
              <View key={match.conceptId} style={styles.semanticChip}>
                <Text style={styles.semanticChipText}>{match.label}</Text>
                <Text style={styles.semanticScore}>{Math.round(match.score * 100)}%</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {searchError ? <Text style={styles.searchError}>Smart Search ist auf die sichere Basissuche zurückgefallen: {searchError}</Text> : null}

      <View style={styles.resultsHead}>
        <Text style={[styles.resultsTitle, phone && styles.resultsTitlePhone]}>Beste Treffer</Text>
        <Pressable style={({ pressed }) => [styles.sortButton, phone && styles.sortButtonPhone, pressed && styles.pressed]}>
          <Text numberOfLines={1} style={[styles.sortText, phone && styles.sortTextPhone]}>Passend sortiert</Text><Chevron size={15} />
        </Pressable>
      </View>

      <View style={styles.cards}>
        {matches.length === 0 ? (
          <View style={[styles.emptyCard, phone && styles.emptyCardPhone]}>
            <TinyPotato size={phone ? 46 : 56} />
            <View style={styles.emptyCopy}>
              <Text style={[styles.emptyTitle, phone && styles.emptyTitlePhone]}>{templateSuggestions.length > 0 ? 'Kein exaktes Rezept' : s.noResultsTitle}</Text>
              <Text style={[styles.emptyText, phone && styles.emptyTextPhone]}>{templateSuggestions.length > 0 ? 'Dafür passen die flexiblen, geprüften Grundideen unten.' : s.noResultsBody}</Text>
            </View>
          </View>
        ) : matches.map((match, index) => (
          <RecipeResultCard key={match.recipe.id} phone={phone} match={match} rank={index + 1} topScore={matches[0]?.score ?? 1} lang={lang} ingredientById={ingredientById} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: match.recipe.id } })} />
        ))}
      </View>

      {templateSuggestions.length > 0 ? (
        <>
          <View style={styles.templateHeading}>
            <Text style={[styles.resultsTitle, phone && styles.resultsTitlePhone]}>Flexible Ideen</Text>
            <Text style={styles.templateHeadingText}>Aus sicheren JSON-Vorlagen, nicht frei erfunden.</Text>
          </View>
          <View style={styles.templateCards}>
            {templateSuggestions.map((suggestion, index) => (
              <TemplateResultCard
                key={suggestion.id}
                suggestion={suggestion}
                rank={index + 1}
                phone={phone}
                onPress={() => router.push({ pathname: '/idea/[id]', params: { id: suggestion.templateId, q: q ?? '' } })}
              />
            ))}
          </View>
        </>
      ) : null}

      <View style={[styles.ctaCard, phone && styles.ctaCardPhone]}>
        <TinyPotato size={phone ? 46 : 54} />
        <View style={styles.ctaCopy}><Text style={[styles.ctaTitle, phone && styles.ctaTitlePhone]}>Dir fehlt etwas?</Text><Text style={[styles.ctaText, phone && styles.ctaTextPhone]}>Zeig mir Rezepte, die ich mit 1–2 Zutaten ergänzen kann.</Text></View>
        <Pressable style={({ pressed }) => [styles.ctaButton, phone && styles.ctaButtonPhone, pressed && styles.pressed]}><Text style={styles.ctaButtonText}>Herzeigen</Text><Chevron size={15} stroke={color.onCharcoal} /></Pressable>
      </View>

      <AppBottomNav active="home" />
    </AppBackground>
  );
}

function RecipeResultCard({ phone, match, rank, topScore, lang, ingredientById, onPress }: { phone: boolean; match: RecipeMatch; rank: number; topScore: number; lang: 'de' | 'en'; ingredientById: Map<string, { names: { de: { one: string }; en: { one: string } } }>; onPress: () => void }) {
  const recipe = match.recipe;
  const totalMin = recipe.prepMin + recipe.cookMin;
  const scoreRatio = Math.max(0, Math.min(1, match.score / Math.max(1, topScore)));
  const pct = Math.max(25, Math.min(98, Math.round(match.requiredCoverage * 70 + scoreRatio * 28)));
  const toolKind = recipe.tools.includes('pan') ? 'pan' : 'pot';
  const note = getNote(match, lang, ingredientById);
  const dishKind = rank === 1 ? 'riceEgg' : rank === 2 ? 'carrotRice' : rank === 3 ? 'riceOnion' : 'eggRice';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.recipeCard, phone && styles.recipeCardPhone, pressed && styles.pressed]}>
      <View style={[styles.rank, phone && styles.rankPhone]}><Text style={styles.rankText}>{rank}</Text></View>
      <View style={[styles.dishArt, phone && styles.dishArtPhone]}><DishDoodle kind={dishKind} size={phone ? 72 : 92} /></View>
      <View style={styles.recipeCopy}>
        <Text numberOfLines={2} style={[styles.recipeTitle, phone && styles.recipeTitlePhone]}>{recipe.title[lang]}</Text>
        <Text style={[styles.recipeSubtitle, phone && styles.recipeSubtitlePhone]}>{recipe.difficulty === 'easy' ? 'Einfach' : 'Mittel'} · {recipe.cuisine?.[lang] ?? 'Alltag'}</Text>
        <View style={styles.recipeMeta}>
          <Meta icon={<Clock size={phone ? 16 : 18} />} text={`${totalMin} Min.`} />
          <Meta icon={<PotPanIcon kind={toolKind} size={phone ? 16 : 18} />} text={toolKind === 'pan' ? 'Pfanne' : 'Topf'} />
          <Meta icon={<PeopleIcon size={phone ? 16 : 18} />} text={`${recipe.baseServings}`} />
        </View>
        <View style={styles.noteRow}>{note.warn ? <Text style={styles.warn}>△</Text> : <Check size={phone ? 15 : 18} />}<Text numberOfLines={1} style={[styles.noteText, phone && styles.noteTextPhone]}>{note.text}</Text></View>
      </View>
      <View style={[styles.score, phone && styles.scorePhone]}>
        <BookmarkIcon size={phone ? 19 : 22} />
        <Text style={[styles.scoreValue, phone && styles.scoreValuePhone]}>{pct}%</Text>
        <View style={styles.scoreTrack}><View style={[styles.scoreFill, { width: `${pct}%` }]} /></View>
      </View>
    </Pressable>
  );
}

function TemplateResultCard({ suggestion, rank, phone, onPress }: { suggestion: TemplateSuggestion; rank: number; phone: boolean; onPress: () => void }) {
  const totalMin = suggestion.prepMin + suggestion.cookMin;
  const toolKind = suggestion.tools.includes('pan') ? 'pan' : 'pot';
  const dishKinds = ['carrotRice', 'riceOnion', 'eggRice', 'riceEgg'] as const;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.templateCard, phone && styles.recipeCardPhone, pressed && styles.pressed]}>
      <View style={[styles.templateRank, phone && styles.rankPhone]}><Text style={styles.rankText}>{rank}</Text></View>
      <View style={[styles.dishArt, phone && styles.dishArtPhone]}><DishDoodle kind={dishKinds[(rank - 1) % dishKinds.length]} size={phone ? 68 : 86} /></View>
      <View style={styles.recipeCopy}>
        <Text numberOfLines={2} style={[styles.recipeTitle, phone && styles.recipeTitlePhone]}>{suggestion.title}</Text>
        <Text numberOfLines={2} style={[styles.recipeSubtitle, phone && styles.recipeSubtitlePhone]}>{suggestion.description}</Text>
        <View style={styles.recipeMeta}>
          <Meta icon={<Clock size={phone ? 16 : 18} />} text={`${totalMin} Min.`} />
          <Meta icon={<PotPanIcon kind={toolKind} size={phone ? 16 : 18} />} text={toolKind === 'pan' ? 'Pfanne' : 'Topf'} />
          <Meta icon={<IngredientDoodle kind={ingredientKind(suggestion.ingredientIds[0] ?? 'carrot')} size={phone ? 16 : 18} />} text={`${suggestion.ingredientIds.length} Zutaten`} />
        </View>
        <Text numberOfLines={2} style={[styles.noteText, phone && styles.noteTextPhone]}>{suggestion.reason}</Text>
      </View>
      <Chevron size={20} />
    </Pressable>
  );
}

function searchModeLabel(mode: 'basic' | 'semantic-pack' | 'micro-model' | 'native-model'): string {
  switch (mode) {
    case 'micro-model': return 'Lokales Mini-KI-Modell';
    case 'native-model': return 'Lokales KI-Modell';
    case 'semantic-pack': return 'Smart-Search-Paket';
    default: return 'Basis-Suche';
  }
}

function Meta({ icon, text }: { icon: ReactNode; text: string }) { return <View style={styles.metaItem}>{icon}<Text style={styles.metaText}>{text}</Text></View>; }
function ingredientKind(id: string) { if (id.includes('noodle') || id.includes('pasta') || id.includes('spaghetti')) return 'noodles'; if (id.includes('rice')) return 'rice'; if (id.includes('onion')) return 'onion'; if (id.includes('carrot')) return 'carrot'; if (id.includes('garlic')) return 'garlic'; if (id.includes('egg')) return 'egg'; if (id.includes('oil')) return 'oil'; if (id.includes('salt')) return 'salt'; return id; }
function getNote(match: RecipeMatch, lang: 'de' | 'en', ingredientById: Map<string, { names: { de: { one: string }; en: { one: string } } }>) {
  if (match.missingRequired.length === 0 && match.missingButSubstitutable.length === 0) return { text: match.missingOptional.length ? `Optional fehlt: ${ingredientById.get(match.missingOptional[0])?.names[lang]?.one ?? match.missingOptional[0]}` : 'Du hast alles.', warn: match.missingOptional.length > 0 };
  const id = match.missingRequired[0] ?? match.missingButSubstitutable[0];
  return { text: `Fehlt: ${ingredientById.get(id)?.names[lang]?.one ?? id}`, warn: true };
}

const styles = StyleSheet.create({
  header: { minHeight: 150, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerPhone: { minHeight: 112, gap: 8 },
  backButton: { width: 50, height: 50, borderRadius: 14, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { color: color.ink, fontSize: 34, lineHeight: 39, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 24, lineHeight: 28 },
  subtitle: { color: color.ink, fontSize: 16, lineHeight: 21, fontFamily: handFont, marginTop: 3 },
  subtitlePhone: { fontSize: 12.5, lineHeight: 16 },

  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 14 },
  filterSquare: { width: 48, height: 48, borderRadius: 14, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  filterSquarePhone: { width: 42, height: 42 },
  filterScroller: { gap: 8, paddingRight: 10 },
  filterChip: { minHeight: 44, borderWidth: 1.5, borderColor: color.ink, borderRadius: 14, paddingHorizontal: 13, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  filterChipPhone: { minHeight: 40, paddingHorizontal: 11 },
  filterChipActive: { backgroundColor: color.paper },
  filterText: { color: color.ink, fontSize: 14, fontFamily: handFont },
  filterTextPhone: { fontSize: 12 },
  filterTextActive: { fontWeight: '700' },

  ingredientsCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 14 },
  unresolvedCard: { marginTop: 10, borderWidth: 1.2, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 14, padding: 11, backgroundColor: color.paper },
  unresolvedTitle: { color: color.ink, fontSize: 14, fontWeight: '700', fontFamily: handFont },
  unresolvedText: { color: color.ink, fontSize: 12, lineHeight: 16, fontFamily: handFont, marginTop: 3 },
  semanticCard: { marginTop: 10, borderWidth: 1.2, borderColor: '#9EBF90', borderRadius: 14, padding: 11, backgroundColor: '#EEF5E8' },
  semanticHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  semanticTitle: { color: color.ink, fontSize: 14, fontWeight: '700', fontFamily: handFont },
  semanticMode: { color: color.muted, fontSize: 11.5, fontFamily: handFont },
  semanticChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  semanticChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#9EBF90', borderRadius: 999, backgroundColor: color.surface, paddingHorizontal: 9, paddingVertical: 5 },
  semanticChipText: { color: color.ink, fontSize: 11.5, fontWeight: '700', fontFamily: handFont },
  semanticScore: { color: color.muted, fontSize: 10.5, fontFamily: handFont },
  searchError: { color: color.dangerInk, fontSize: 11.5, lineHeight: 16, fontFamily: handFont, marginTop: 7 },
  ingredientsHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  sectionTitlePhone: { fontSize: 15.5, lineHeight: 19 },
  ingredientsScroller: { gap: 12, paddingTop: 12, paddingRight: 10 },
  ingredientItem: { width: 66, alignItems: 'center', gap: 3 },
  ingredientLabel: { color: color.ink, fontSize: 12.5, lineHeight: 16, fontFamily: handFont, textAlign: 'center', width: '100%' },
  ingredientLabelPhone: { fontSize: 10.5, lineHeight: 13 },

  resultsHead: { marginTop: 18, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  resultsTitle: { color: color.ink, fontSize: 27, lineHeight: 32, fontWeight: '700', fontFamily: handFont, borderBottomWidth: 2, borderBottomColor: color.ink, paddingBottom: 3 },
  resultsTitlePhone: { fontSize: 21, lineHeight: 25 },
  sortButton: { minHeight: 42, borderWidth: 1.5, borderColor: color.ink, borderRadius: 13, paddingHorizontal: 12, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 5 },
  sortButtonPhone: { minHeight: 38, paddingHorizontal: 9 },
  sortText: { color: color.ink, fontSize: 13.5, fontFamily: handFont },
  sortTextPhone: { fontSize: 11.5 },

  cards: { gap: 11 },
  emptyCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  emptyCardPhone: { padding: 12, gap: 9 },
  emptyCopy: { flex: 1, minWidth: 0 },
  emptyTitle: { color: color.ink, fontSize: 19, lineHeight: 23, fontWeight: '700', fontFamily: handFont },
  emptyTitlePhone: { fontSize: 16, lineHeight: 20 },
  emptyText: { color: color.ink, fontSize: 14, lineHeight: 19, fontFamily: handFont, marginTop: 3 },
  emptyTextPhone: { fontSize: 12.5, lineHeight: 16 },

  recipeCard: { minHeight: 140, borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11, position: 'relative' },
  recipeCardPhone: { minHeight: 120, padding: 10, gap: 8 },
  rank: { position: 'absolute', left: 12, top: 12, width: 31, height: 31, borderRadius: 9, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  rankPhone: { left: 8, top: 8, width: 26, height: 26 },
  rankText: { color: color.onCharcoal, fontSize: 16, fontWeight: '700' },
  dishArt: { width: 104, alignItems: 'center', paddingTop: 12 },
  dishArtPhone: { width: 76, paddingTop: 8 },
  recipeCopy: { flex: 1, minWidth: 0 },
  recipeTitle: { color: color.ink, fontSize: 21, lineHeight: 26, fontWeight: '700', fontFamily: handFont },
  recipeTitlePhone: { fontSize: 15.5, lineHeight: 19 },
  recipeSubtitle: { color: color.ink, fontSize: 14, lineHeight: 18, fontFamily: handFont, marginTop: 2 },
  recipeSubtitlePhone: { fontSize: 11.5, lineHeight: 14 },
  recipeMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 7 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: color.ink, fontSize: 11.5, fontFamily: handFont },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 7 },
  warn: { color: color.ink, fontSize: 14, fontWeight: '700' },
  noteText: { color: color.ink, fontSize: 12.5, lineHeight: 16, fontFamily: handFont, flex: 1 },
  noteTextPhone: { fontSize: 10.5, lineHeight: 13 },
  score: { width: 72, alignItems: 'center', gap: 6, flexShrink: 0 },
  scorePhone: { width: 48 },
  scoreValue: { color: color.ink, fontSize: 22, lineHeight: 25, fontWeight: '700', fontFamily: handFont },
  scoreValuePhone: { fontSize: 16, lineHeight: 19 },
  scoreTrack: { width: '100%', height: 7, borderWidth: 1, borderColor: color.ink, borderRadius: 999, overflow: 'hidden' },
  scoreFill: { height: '100%', backgroundColor: color.ink },

  templateHeading: { marginTop: 20, marginBottom: 9 },
  templateHeadingText: { color: color.muted, fontSize: 12, lineHeight: 16, fontFamily: handFont, marginTop: 4 },
  templateCards: { gap: 10 },
  templateCard: { minHeight: 132, borderWidth: 1.5, borderColor: color.ink, borderStyle: 'dashed', borderRadius: 18, backgroundColor: color.surface, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11, position: 'relative' },
  templateRank: { position: 'absolute', left: 12, top: 12, width: 31, height: 31, borderRadius: 9, borderWidth: 1.5, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  ctaCard: { marginTop: 16, borderWidth: 1.5, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 18, backgroundColor: color.paper, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11 },
  ctaCardPhone: { padding: 11, gap: 8 },
  ctaCopy: { flex: 1, minWidth: 0 },
  ctaTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  ctaTitlePhone: { fontSize: 15, lineHeight: 18 },
  ctaText: { color: color.ink, fontSize: 13.5, lineHeight: 18, fontFamily: handFont, marginTop: 2 },
  ctaTextPhone: { fontSize: 11.5, lineHeight: 15 },
  ctaButton: { minHeight: 42, borderRadius: 13, backgroundColor: color.charcoal, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  ctaButtonPhone: { minHeight: 38, paddingHorizontal: 10 },
  ctaButtonText: { color: color.onCharcoal, fontSize: 12.5, fontWeight: '700', fontFamily: handFont },
  pressed: { opacity: 0.76 },
});
