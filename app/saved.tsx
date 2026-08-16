import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color } from '@/design/tokens';
import { BookmarkIcon, DishDoodle, FilterIcon, PeopleIcon } from '@/illustrations/ResultsArt';
import { Clock, Search } from '@/illustrations/icons';
import { ChefHatIcon, MoreIcon } from '@/illustrations/HomeArt';
import { HeartOutline, SavedHero, Sparkles, TagIcon, TipPotato } from '@/illustrations/SavedArt';
import type { HistoryEntry, Recipe } from '@/domain/types';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });
type TabKey = 'all' | 'favorites' | 'cooked' | 'categories';

export default function SavedScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const desktop = width >= 900;
  const { lang, saved, recipes, history, taste, toggleSaved } = useAppState();
  const [tab, setTab] = useState<TabKey>('all');
  const [query, setQuery] = useState('');

  const savedRecipes = useMemo(() => recipes.filter((recipe) => saved.has(recipe.id)), [recipes, saved]);
  const historyByRecipe = useMemo(() => groupHistory(history), [history]);
  const favoriteIds = useMemo(() => new Set(Object.entries(taste.recipeRatings).filter(([, rating]) => rating === 'good').map(([id]) => id)), [taste.recipeRatings]);
  const cookedIds = useMemo(() => new Set(history.map((entry) => entry.recipeId)), [history]);

  const filteredRecipes = useMemo(() => {
    let list = tab === 'cooked'
      ? recipes.filter((recipe) => cookedIds.has(recipe.id))
      : tab === 'favorites'
        ? recipes.filter((recipe) => favoriteIds.has(recipe.id))
        : [...savedRecipes];
    if (tab === 'categories') list.sort((a, b) => categoryLabel(a, lang).localeCompare(categoryLabel(b, lang)));
    if (query.trim()) {
      const needle = query.trim().toLowerCase();
      list = list.filter((recipe) => [recipe.title[lang], recipe.description[lang], recipe.cuisine?.[lang] ?? '', categoryLabel(recipe, lang)].join(' ').toLowerCase().includes(needle));
    }
    return list.sort((a, b) => (historyByRecipe.get(b.id)?.latestMs ?? 0) - (historyByRecipe.get(a.id)?.latestMs ?? 0) || a.title[lang].localeCompare(b.title[lang]));
  }, [savedRecipes, recipes, tab, favoriteIds, cookedIds, query, historyByRecipe, lang]);

  const stats = [
    { icon: <BookmarkIcon size={phone ? 23 : 28} />, value: savedRecipes.length, label: lang === 'de' ? 'Gespeichert' : 'Saved' },
    { icon: <ChefHatIcon size={phone ? 24 : 30} />, value: savedRecipes.filter((recipe) => cookedIds.has(recipe.id)).length, label: lang === 'de' ? 'Selbst gemacht' : 'Cooked' },
    { icon: <HeartOutline size={phone ? 23 : 28} />, value: savedRecipes.filter((recipe) => favoriteIds.has(recipe.id)).length, label: lang === 'de' ? 'Favoriten' : 'Favorites' },
    { icon: <Clock size={phone ? 23 : 28} />, value: new Set(history.slice(0, 8).map((entry) => entry.recipeId)).size, label: lang === 'de' ? 'Zuletzt gekocht' : 'Recently cooked' },
  ];

  return (
    <AppBackground bottomNav={<AppBottomNav active="saved" />}>
      <View style={[styles.header, phone && styles.headerPhone]}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>{lang === 'de' ? 'Gespeichert' : 'Saved'}</Text>
          <Text style={[styles.subtitle, phone && styles.subtitlePhone]}>{lang === 'de' ? 'Deine Lieblingsrezepte auf einen Blick.' : 'Your favorite recipes at a glance.'}</Text>
        </View>
        <SavedHero width={phone ? 150 : desktop ? 320 : 230} />
      </View>

      <View style={styles.statsCard}>
        {stats.map((stat, index) => (
          <View key={stat.label} style={[styles.statCell, phone && styles.statCellPhone, index % 2 === 0 && phone && styles.statCellRightBorder, index < 2 && phone && styles.statCellBottomBorder, index < stats.length - 1 && !phone && styles.statCellDesktopDivider]}>
            <View style={styles.statIcon}>{stat.icon}</View>
            <Text style={[styles.statValue, phone && styles.statValuePhone]}>{stat.value}</Text>
            <Text numberOfLines={2} style={[styles.statLabel, phone && styles.statLabelPhone]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroller}>
        <TabButton active={tab === 'all'} label={lang === 'de' ? 'Alle Rezepte' : 'All recipes'} onPress={() => setTab('all')} />
        <TabButton active={tab === 'favorites'} icon={<HeartOutline size={20} />} label={lang === 'de' ? 'Favoriten' : 'Favorites'} onPress={() => setTab('favorites')} />
        <TabButton active={tab === 'cooked'} icon={<ChefHatIcon size={22} />} label={lang === 'de' ? 'Selbst gemacht' : 'Cooked'} onPress={() => setTab('cooked')} />
        <TabButton active={tab === 'categories'} icon={<TagIcon size={20} />} label={lang === 'de' ? 'Kategorien' : 'Categories'} onPress={() => setTab('categories')} />
      </ScrollView>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={phone ? 21 : 24} />
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID} value={query} onChangeText={setQuery} placeholder={lang === 'de' ? 'Rezepte durchsuchen...' : 'Search recipes...'} placeholderTextColor={color.muted} style={[styles.searchInput, phone && styles.searchInputPhone]} />
        </View>
        <Pressable style={({ pressed }) => [styles.filterButton, phone && styles.filterButtonPhone, pressed && styles.pressed]}>
          <FilterIcon size={phone ? 21 : 23} />
          {!phone ? <Text style={styles.filterText}>{lang === 'de' ? 'Filtern & Sortieren' : 'Filter & sort'}</Text> : null}
        </Pressable>
      </View>

      {filteredRecipes.length === 0 ? (
        <View style={[styles.emptyCard, phone && styles.emptyCardPhone]}>
          <TipPotato size={phone ? 74 : 92} />
          <View style={styles.emptyCopy}>
            <Text style={[styles.emptyTitle, phone && styles.emptyTitlePhone]}>{lang === 'de' ? 'Noch nichts gespeichert.' : 'Nothing saved yet.'}</Text>
            <Text style={[styles.emptyText, phone && styles.emptyTextPhone]}>{lang === 'de' ? 'Tippe bei einem Rezept auf das Lesezeichen. Dann findest du es hier sofort wieder.' : 'Tap the bookmark on a recipe and it will appear here.'}</Text>
          </View>
          <Pressable onPress={() => router.push('/results')} style={({ pressed }) => [styles.primaryButton, phone && styles.primaryButtonPhone, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>{lang === 'de' ? 'Rezepte entdecken' : 'Discover recipes'}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.recipeList}>
          {filteredRecipes.map((recipe) => {
            const historyInfo = historyByRecipe.get(recipe.id);
            const rating = historyInfo?.averageScore;
            return (
              <Pressable key={recipe.id} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })} style={({ pressed }) => [styles.recipeCard, phone && styles.recipeCardPhone, pressed && styles.pressed]}>
                <View style={[styles.recipeArt, phone && styles.recipeArtPhone]}>
                  <View style={styles.spark}><Sparkles size={14} /></View>
                  <DishDoodle kind={dishKindForRecipe(recipe.id)} size={phone ? 78 : 104} />
                </View>
                <View style={styles.recipeCopy}>
                  <Text numberOfLines={2} style={[styles.recipeTitle, phone && styles.recipeTitlePhone]}>{recipe.title[lang]}</Text>
                  <Text numberOfLines={1} style={[styles.recipeSubtitle, phone && styles.recipeSubtitlePhone]}>{difficultyLabel(recipe, lang)} · {cuisineLabel(recipe, lang)}</Text>
                  <View style={styles.metaRow}>
                    <MiniMeta icon={<Clock size={phone ? 17 : 20} />} text={`${recipe.prepMin + recipe.cookMin} Min.`} />
                    <MiniMeta icon={<PeopleIcon size={phone ? 17 : 20} />} text={`${recipe.baseServings}`} />
                  </View>
                  <Text style={[styles.stars, phone && styles.starsPhone]}>{rating ? renderStars(rating) : '☆☆☆☆☆'} <Text style={styles.ratingCount}>{historyInfo?.ratedCount ? `(${historyInfo.ratedCount})` : (lang === 'de' ? '(noch nicht bewertet)' : '(not rated yet)')}</Text></Text>
                  <Text style={[styles.lastCooked, phone && styles.lastCookedPhone]}>{lang === 'de' ? 'Zuletzt' : 'Last'}: {formatRelativeDate(historyInfo?.latestIso, lang)}</Text>
                </View>
                <View style={styles.cardActions}>
                  <Pressable onPress={() => void toggleSaved(recipe.id)} style={({ pressed }) => [styles.bookmarkButton, phone && styles.bookmarkButtonPhone, pressed && styles.pressed]}>
                    <BookmarkIcon size={phone ? 20 : 24} />
                  </Pressable>
                  <Pressable style={({ pressed }) => [styles.moreButton, phone && styles.moreButtonPhone, pressed && styles.pressed]}><MoreIcon size={phone ? 18 : 21} /></Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={[styles.tipCard, phone && styles.tipCardPhone]}>
        <View style={styles.tipIntro}><TipPotato size={phone ? 58 : 70} /><View style={styles.tipCopy}><Text style={styles.tipTitle}>{lang === 'de' ? 'Tipp vom Kartoffelkoch' : 'Potato chef tip'}</Text><Text style={styles.tipText}>{lang === 'de' ? 'Speichere Rezepte mit dem Lesezeichen – ohne Suchen, ohne Chaos.' : 'Bookmark recipes so you can find them without searching.'}</Text></View></View>
        <Pressable onPress={() => router.push('/results')} style={({ pressed }) => [styles.tipButton, phone && styles.tipButtonPhone, pressed && styles.pressed]}>
          <Text style={styles.tipButtonText}>{lang === 'de' ? '＋ Neues Rezept speichern' : '＋ Save a new recipe'}</Text>
        </Pressable>
      </View>
    </AppBackground>
  );
}

function TabButton({ label, icon, active, onPress }: { label: string; icon?: ReactNode; active?: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.tab, active && styles.tabActive, pressed && styles.pressed]}>{icon}<Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text></Pressable>;
}
function MiniMeta({ icon, text }: { icon: ReactNode; text: string }) { return <View style={styles.miniMeta}>{icon}<Text style={styles.miniMetaText}>{text}</Text></View>; }
function groupHistory(history: HistoryEntry[]) {
  const map = new Map<string, { count: number; latestIso: string; latestMs: number; ratedCount: number; averageScore?: number }>();
  const totals = new Map<string, { score: number; count: number }>();
  for (const entry of history) {
    const ms = new Date(entry.cookedAt).getTime() || 0;
    const prev = map.get(entry.recipeId);
    if (entry.feedbackScore != null) {
      const total = totals.get(entry.recipeId) ?? { score: 0, count: 0 };
      totals.set(entry.recipeId, { score: total.score + entry.feedbackScore, count: total.count + 1 });
    }
    map.set(entry.recipeId, {
      count: (prev?.count ?? 0) + 1,
      latestIso: !prev || ms > prev.latestMs ? entry.cookedAt : prev.latestIso,
      latestMs: Math.max(ms, prev?.latestMs ?? 0),
      ratedCount: 0,
    });
  }
  for (const [recipeId, summary] of map) {
    const total = totals.get(recipeId);
    summary.ratedCount = total?.count ?? 0;
    summary.averageScore = total?.count ? Math.round((total.score / total.count) * 10) / 10 : undefined;
  }
  return map;
}
function renderStars(stars: number) { const full = Math.max(0, Math.min(5, Math.round(stars))); return `${'★'.repeat(full)}${'☆'.repeat(5 - full)}`; }
function dishKindForRecipe(id: string): 'riceEgg' | 'carrotRice' | 'riceOnion' | 'eggRice' { if (id.includes('gebratener')) return 'eggRice'; if (id.includes('karotten') || id.includes('kartoffel')) return 'carrotRice'; if (id.includes('zwiebeln')) return 'riceOnion'; return 'riceEgg'; }
function formatRelativeDate(iso: string | undefined, lang: 'de' | 'en') { if (!iso) return '—'; const date = new Date(iso); const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime(); const diff = Math.round((today - day) / 86400000); if (diff === 0) return lang === 'de' ? 'Heute' : 'Today'; if (diff === 1) return lang === 'de' ? 'Gestern' : 'Yesterday'; return date.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short' }); }
function difficultyLabel(recipe: Recipe, lang: 'de' | 'en') { return recipe.difficulty === 'easy' ? (lang === 'de' ? 'Einfach' : 'Easy') : (lang === 'de' ? 'Mittel' : 'Medium'); }
function cuisineLabel(recipe: Recipe, lang: 'de' | 'en') { return recipe.cuisine?.[lang] ?? categoryLabel(recipe, lang); }
function categoryLabel(recipe: Recipe, lang: 'de' | 'en') { if (recipe.dietTags.includes('vegetarian')) return lang === 'de' ? 'Vegetarisch' : 'Vegetarian'; if (recipe.tools.includes('pot')) return lang === 'de' ? 'Eintopf' : 'One pot'; return lang === 'de' ? 'Alltag' : 'Everyday'; }

const styles = StyleSheet.create({
  header: { minHeight: 185, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  headerPhone: { minHeight: 130, alignItems: 'flex-start', gap: 6 },
  headerCopy: { flex: 1, minWidth: 0, paddingTop: 12 },
  title: { color: color.ink, fontSize: 48, lineHeight: 53, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 31, lineHeight: 36 },
  subtitle: { color: color.ink, fontSize: 19, lineHeight: 25, fontFamily: handFont, marginTop: 7 },
  subtitlePhone: { fontSize: 14.5, lineHeight: 19, maxWidth: 220 },

  statsCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  statCell: { flex: 1, minWidth: 0, minHeight: 112, alignItems: 'center', justifyContent: 'center', padding: 12 },
  statCellPhone: { flexBasis: '50%', minHeight: 92, padding: 9 },
  statCellRightBorder: { borderRightWidth: 1, borderRightColor: color.divider },
  statCellBottomBorder: { borderBottomWidth: 1, borderBottomColor: color.divider },
  statCellDesktopDivider: { borderRightWidth: 1, borderRightColor: color.divider },
  statIcon: { height: 29, justifyContent: 'center' },
  statValue: { color: color.ink, fontSize: 30, lineHeight: 34, fontWeight: '700', fontFamily: handFont, marginTop: 5 },
  statValuePhone: { fontSize: 24, lineHeight: 28 },
  statLabel: { color: color.ink, fontSize: 16, lineHeight: 20, fontFamily: handFont, textAlign: 'center', marginTop: 3 },
  statLabelPhone: { fontSize: 12.5, lineHeight: 16 },

  tabsScroller: { gap: 8, paddingVertical: 14, paddingRight: 10 },
  tab: { minHeight: 44, borderWidth: 1.5, borderColor: color.ink, borderRadius: 14, backgroundColor: color.surface, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  tabActive: { backgroundColor: color.charcoal },
  tabText: { color: color.ink, fontSize: 14, fontFamily: handFont },
  tabTextActive: { color: color.onCharcoal, fontWeight: '700' },

  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  searchBox: { flex: 1, minHeight: 50, borderWidth: 1.5, borderColor: color.divider, borderRadius: 15, backgroundColor: color.surface, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, minWidth: 0, color: color.ink, fontSize: 15, fontFamily: handFont, paddingVertical: 10 },
  searchInputPhone: { fontSize: 13.5 },
  filterButton: { minWidth: 190, minHeight: 50, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  filterButtonPhone: { minWidth: 50, width: 50, paddingHorizontal: 0 },
  filterText: { color: color.ink, fontSize: 15, fontFamily: handFont },

  emptyCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  emptyCardPhone: { flexDirection: 'column', textAlign: 'center', padding: 18 },
  emptyCopy: { flex: 1, minWidth: 0 },
  emptyTitle: { color: color.ink, fontSize: 24, lineHeight: 28, fontWeight: '700', fontFamily: handFont },
  emptyTitlePhone: { fontSize: 21, lineHeight: 25, textAlign: 'center' },
  emptyText: { color: color.ink, fontSize: 16, lineHeight: 22, fontFamily: handFont, marginTop: 5 },
  emptyTextPhone: { fontSize: 13.5, lineHeight: 19, textAlign: 'center' },
  primaryButton: { minHeight: 50, borderRadius: 15, backgroundColor: color.charcoal, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  primaryButtonPhone: { alignSelf: 'stretch', width: '100%', marginTop: 4 },
  primaryButtonText: { color: color.onCharcoal, fontSize: 15, fontWeight: '700', fontFamily: handFont },

  recipeList: { gap: 12 },
  recipeCard: { minHeight: 150, borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center' },
  recipeCardPhone: { minHeight: 128, padding: 11, gap: 9, alignItems: 'flex-start' },
  recipeArt: { width: 112, alignItems: 'center', position: 'relative' },
  recipeArtPhone: { width: 82 },
  spark: { position: 'absolute', left: 0, top: 0 },
  recipeCopy: { flex: 1, minWidth: 0 },
  recipeTitle: { color: color.ink, fontSize: 23, lineHeight: 28, fontWeight: '700', fontFamily: handFont },
  recipeTitlePhone: { fontSize: 16.5, lineHeight: 20 },
  recipeSubtitle: { color: color.ink, fontSize: 15, lineHeight: 20, fontFamily: handFont, marginTop: 3 },
  recipeSubtitlePhone: { fontSize: 12.5, lineHeight: 16 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 7 },
  miniMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  miniMetaText: { color: color.ink, fontSize: 12.5, fontFamily: handFont },
  stars: { color: color.ink, fontSize: 18, marginTop: 6 },
  starsPhone: { fontSize: 14 },
  ratingCount: { color: color.ink, fontSize: 12, fontFamily: handFont },
  lastCooked: { color: color.ink, fontSize: 13.5, fontFamily: handFont, marginTop: 6 },
  lastCookedPhone: { fontSize: 11.5 },
  cardActions: { flexShrink: 0, alignItems: 'center', gap: 8 },
  bookmarkButton: { width: 44, height: 44, borderRadius: 13, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  bookmarkButtonPhone: { width: 36, height: 36 },
  moreButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  moreButtonPhone: { width: 34, height: 34 },

  tipCard: { marginTop: 16, borderWidth: 1.5, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 19, backgroundColor: color.paper, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  tipCardPhone: { flexDirection: 'column', alignItems: 'stretch' },
  tipIntro: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipCopy: { flex: 1, minWidth: 0 },
  tipTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  tipText: { color: color.ink, fontSize: 13.5, lineHeight: 18, fontFamily: handFont, marginTop: 3 },
  tipButton: { minHeight: 48, borderRadius: 14, backgroundColor: color.charcoal, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  tipButtonPhone: { width: '100%' },
  tipButtonText: { color: color.onCharcoal, fontSize: 14, fontWeight: '700', fontFamily: handFont },
  pressed: { opacity: 0.76 },
});
