import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Chevron, Clock } from '@/illustrations/icons';
import { BasketIcon, ChefHatIcon, DownloadIcon, HomeIcon, LeafIcon, MoreIcon } from '@/illustrations/HomeArt';
import { BookmarkIcon } from '@/illustrations/ResultsArt';
import { matchRecipes } from '@/domain/matching/matcher';
import type { TipContent } from '@/domain/types';
import {
  CategoryIcon,
  KnowledgeScene,
  RecipeScene,
  TipBannerArt,
  TipScene,
  TipsHero,
  type KnowledgeSceneKind,
  type RecipeSceneKind,
  type TipSceneKind,
} from '@/illustrations/TipsArt';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

const green = '#5F8F46';
const greenPale = '#EDF4E7';

type Category = 'all' | 'shelf' | 'cook' | 'store' | 'waste' | 'earth';



export default function TipsScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const medium = width >= 620;
  const mobile = width < 600;
  const { recipes, tips: contentTips, lang, saved, toggleSaved, pantry, settings, taste, history } = useAppState();
  const [category, setCategory] = useState<Category>('all');
  const [likedTips, setLikedTips] = useState<Set<string>>(new Set());
  const categoryData: { key: Category; label: string; icon: Parameters<typeof CategoryIcon>[0]['kind'] }[] = lang === 'de' ? [
    { key: 'all', label: 'Alle Tipps', icon: 'all' }, { key: 'shelf', label: 'Haltbarkeit', icon: 'shelf' }, { key: 'cook', label: 'Kochen', icon: 'cook' }, { key: 'store', label: 'Lagern', icon: 'store' }, { key: 'waste', label: 'Zero Waste', icon: 'waste' }, { key: 'earth', label: 'Nachhaltig leben', icon: 'earth' },
  ] : [
    { key: 'all', label: 'All tips', icon: 'all' }, { key: 'shelf', label: 'Shelf life', icon: 'shelf' }, { key: 'cook', label: 'Cooking', icon: 'cook' }, { key: 'store', label: 'Storage', icon: 'store' }, { key: 'waste', label: 'Zero waste', icon: 'waste' }, { key: 'earth', label: 'Sustainable living', icon: 'earth' },
  ];

  const tipCards = useMemo(() => contentTips.filter((item) => item.kind === 'tip' && !item.featured), [contentTips]);
  const visibleTips = category === 'all' ? tipCards : tipCards.filter((tip) => tip.category === category);
  const knowledge = useMemo(() => contentTips.filter((item) => item.kind === 'article'), [contentTips]);
  const featuredTip = useMemo(() => contentTips.find((item) => item.featured) ?? tipCards[0], [contentTips, tipCards]);
  const suggestedRecipes = useMemo(() => {
    const availableIds = new Set(pantry.map((batch) => batch.ingredientId));
    return matchRecipes(recipes, {
      availableIds,
      urgency: new Map(),
      constraints: {},
      settings,
      taste,
      history,
    }, { minimumCoverage: 0 }).slice(0, 4).map((match) => match.recipe);
  }, [recipes, pantry, settings, taste, history]);
  const recipeScenes: RecipeSceneKind[] = ['frittata', 'soup', 'pasta', 'apple'];
  const sceneWidth = wide
    ? Math.max(215, (Math.min(width - 32, 1180) - 48) / 4)
    : medium
      ? Math.max(250, (width - 64) / 2)
      : Math.max(260, width - 48);

  const toggleTip = (id: string) => {
    setLikedTips((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="tips" />}>
      <View style={styles.page}>
        <View style={styles.headerBar}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <ArrowBack size={28} />
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]}>
              <BookmarkIcon size={24} />
            </Pressable>
            <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.push('/settings')}>
              <MoreIcon size={24} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.heroRow, !wide && styles.heroRowStack, mobile && styles.heroRowPhone]}>
          <View style={styles.heroCopy}>
            <View style={styles.titleRow}>
              <Text style={[styles.pageTitle, mobile && styles.pageTitleMobile]}>{lang === 'de' ? 'Tipps & Rezepte' : 'Tips & recipes'}</Text>
              <LeafIcon size={42} />
            </View>
            <Text style={styles.pageSubtitle}>{lang === 'de' ? 'Wissen, Inspiration und leckere Ideen.' : 'Know-how, inspiration and useful ideas.'}</Text>
          </View>
          <View style={styles.heroArt}><TipsHero width={mobile ? 145 : wide ? 420 : Math.min(340, width - 32)} /></View>
        </View>

        <View style={[styles.categoryRow, mobile && styles.categoryRowMobile]}>
          {categoryData.map((item) => (
            <Pressable
              key={item.key}
              style={({ pressed }) => [styles.categoryChip, category === item.key && styles.categoryChipActive, pressed && styles.pressed]}
              onPress={() => setCategory(item.key)}
            >
              <CategoryIcon kind={item.icon} size={25} />
              <Text style={[styles.categoryText, category === item.key && styles.categoryTextActive]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <SectionHeader title={lang === 'de' ? 'Beliebte Tipps' : 'Popular tips'} action={lang === 'de' ? 'Alle Tipps anzeigen' : 'Show all tips'} />
        <View style={styles.cardGrid}>
          {visibleTips.map((tip) => (
            <Pressable key={tip.id} style={({ pressed }) => [styles.tipCard, gridWidth(wide, medium), pressed && styles.pressed]} onPress={() => router.push({ pathname: '/tip/[id]', params: { id: tip.id } })}>
              <View style={styles.sceneWrap}>
                <TipScene kind={tipSceneKind(tip)} width={sceneWidth} />
                <Pressable style={({ pressed }) => [styles.heartCircle, pressed && styles.pressed]} onPress={(event) => { event.stopPropagation(); toggleTip(tip.id); }}>
                  <Text style={styles.heartText}>{likedTips.has(tip.id) ? '♥' : '♡'}</Text>
                </Pressable>
              </View>
              <View style={styles.tipBody}>
                <Text style={styles.tipTitle}>{tip.title[lang]}</Text>
                <Text style={styles.tipDescription}>{tip.summary[lang]}</Text>
                {tip.label ? <View style={styles.labelPill}><Text style={styles.labelPillText}>{tip.label[lang]}</Text></View> : null}
              </View>
            </Pressable>
          ))}
        </View>

        <SectionHeader title={lang === 'de' ? 'Rezepte für dich' : 'Recipes for you'} action={lang === 'de' ? 'Alle Rezepte anzeigen' : 'Show all recipes'} onPress={() => router.push('/results')} />
        <View style={styles.cardGrid}>
          {suggestedRecipes.map((recipe, index) => (
            <Pressable
              key={recipe.id}
              style={({ pressed }) => [styles.recipeCard, gridWidth(wide, medium), pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
            >
              <View style={styles.sceneWrap}>
                <RecipeScene kind={recipeScenes[index] ?? 'pasta'} width={sceneWidth} />
                <View style={styles.timePill}>
                  <Clock size={18} />
                  <Text style={styles.timeText}>{recipe.prepMin + recipe.cookMin} Min.</Text>
                </View>
                <Pressable style={({ pressed }) => [styles.heartCircle, pressed && styles.pressed]} onPress={(e) => { e.stopPropagation(); void toggleSaved(recipe.id); }}>
                  <Text style={styles.heartText}>{saved.has(recipe.id) ? '♥' : '♡'}</Text>
                </Pressable>
              </View>
              <View style={styles.recipeBody}>
                <Text style={styles.recipeTitle}>{recipe.title[lang]}</Text>
                <Text style={styles.recipeDescription} numberOfLines={2}>{recipe.description[lang]}</Text>
                <View style={styles.recipeMetaRow}>
                  <ChefHatIcon size={20} />
                  <Text style={styles.recipeMeta}>{recipe.difficulty === 'easy' ? (lang === 'de' ? 'Einfach' : 'Easy') : (lang === 'de' ? 'Mittel' : 'Medium')}</Text>
                  {recipe.dietTags.includes('vegan') || recipe.dietTags.includes('vegetarian') ? <LeafIcon size={20} /> : null}
                  <Text style={styles.recipeMeta}>{recipe.dietTags.includes('vegan') ? 'Vegan' : recipe.dietTags.includes('vegetarian') ? (lang === 'de' ? 'Vegetarisch' : 'Vegetarian') : (lang === 'de' ? 'Alltag' : 'Everyday')}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {featuredTip ? <View style={[styles.tipBanner, !medium && styles.tipBannerStack, mobile && styles.tipBannerMobile]}>
          <TipBannerArt width={92} />
          <View style={styles.tipBannerCopy}>
            <Text style={styles.tipBannerTitle}>{featuredTip.label?.[lang] ?? (lang === 'de' ? 'FütterMich-Tipp' : 'FütterMich tip')} ⭐</Text>
            <Text style={styles.tipBannerText}>{featuredTip.summary[lang]}</Text>
          </View>
          <Pressable style={({ pressed }) => [styles.bannerButton, !medium && styles.bannerButtonCompact, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/tip/[id]', params: { id: featuredTip.id } })}>
            <Text style={styles.bannerButtonText}>{lang === 'de' ? 'Tipp öffnen' : 'Open tip'}</Text>
            <Chevron size={20} />
          </Pressable>
        </View> : null}

        <SectionHeader title={lang === 'de' ? 'Wissenswertes' : 'Good to know'} action={lang === 'de' ? 'Alle Artikel anzeigen' : 'Show all articles'} />
        <View style={styles.knowledgeGrid}>
          {knowledge.map((article) => (
            <Pressable key={article.id} style={({ pressed }) => [styles.knowledgeCard, gridWidth(wide, medium), pressed && styles.pressed]} onPress={() => router.push({ pathname: '/tip/[id]', params: { id: article.id } })}>
              <KnowledgeScene kind={knowledgeSceneKind(article)} width={98} />
              <View style={styles.knowledgeCopy}>
                <Text style={styles.knowledgeTitle}>{article.title[lang]}</Text>
                <Text style={styles.knowledgeBody}>{article.summary[lang]}</Text>
                <View style={styles.readingRow}>
                  <Text style={styles.bookGlyph}>▤</Text>
                  <Text style={styles.readingText}>{article.readingMinutes ?? 3} Min. {lang === 'de' ? 'Lesezeit' : 'read'}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </AppBackground>
  );
}

function tipSceneKind(tip: TipContent): TipSceneKind {
  return ['jars', 'leftovers', 'fridge', 'waste'].includes(tip.scene)
    ? tip.scene as TipSceneKind
    : 'leftovers';
}

function knowledgeSceneKind(article: TipContent): KnowledgeSceneKind {
  return ['season', 'shopping', 'ferment', 'compost'].includes(article.scene)
    ? article.scene as KnowledgeSceneKind
    : 'season';
}

function gridWidth(wide: boolean, medium: boolean) {
  return wide ? styles.gridFour : medium ? styles.gridTwo : styles.gridOne;
}

function SectionHeader({ title, action, onPress }: { title: string; action: string; onPress?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable style={({ pressed }) => [styles.sectionAction, pressed && styles.pressed]} onPress={onPress}>
        <Text style={styles.sectionActionText}>{action}</Text>
        <Chevron size={18} />
      </Pressable>
    </View>
  );
}

function BottomItem({ icon, label, active, onPress }: { icon: ReactNode; label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.bottomItem, pressed && styles.pressed]}>
      <View style={styles.bottomIcon}>{icon}</View>
      <Text style={[styles.bottomLabel, active && styles.bottomLabelActive]}>{label}</Text>
      {active ? <View style={styles.bottomUnderline} /> : <View style={styles.bottomUnderlineSpacer} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pageTitleMobile: { fontSize: 30, lineHeight: 35 },
  page: { width: '100%', maxWidth: 1180, alignSelf: 'center' },

  categoryRowMobile: { gap: 8 },
  tipBannerMobile: { paddingHorizontal: 12 },
  bannerButtonCompact: { width: '100%' },
  bottomNavMobile: { paddingHorizontal: 2 },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerActions: { flexDirection: 'row', gap: 12 },
  lightSquare: { width: 50, height: 50, borderRadius: 16, borderWidth: 1.8, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginTop: -8 },
  heroRowStack: { flexDirection: 'column', marginTop: 14 },
  heroRowPhone: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  heroCopy: { flex: 1, paddingTop: 34 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  pageTitle: { ...type.title, fontSize: 42, lineHeight: 48, fontFamily: handFont },
  pageSubtitle: { ...type.bodyBig, fontSize: 19, lineHeight: 26, fontFamily: handFont, marginTop: 8 },
  heroArt: { alignItems: 'flex-end' },

  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 12 },
  categoryChip: { minHeight: 46, borderWidth: 1.5, borderColor: color.divider, borderRadius: 14, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18 },
  categoryChipActive: { backgroundColor: green, borderColor: green },
  categoryText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17, lineHeight: 22 },
  categoryTextActive: { color: color.onCharcoal, fontWeight: '700' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginTop: 24, marginBottom: 12 },
  sectionTitle: { ...type.title, fontSize: 24, lineHeight: 29, fontFamily: handFont },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sectionActionText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17, lineHeight: 22 },

  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  gridFour: { width: '23.6%' },
  gridTwo: { width: '48.6%' },
  gridOne: { width: '100%' },
  tipCard: { borderWidth: 1.3, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden' },
  sceneWrap: { position: 'relative', alignItems: 'center', overflow: 'hidden' },
  heartCircle: { position: 'absolute', right: 10, top: 10, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,252,246,0.94)', borderWidth: 1.2, borderColor: color.divider, alignItems: 'center', justifyContent: 'center' },
  heartText: { fontSize: 23, lineHeight: 27, color: color.ink },
  tipBody: { padding: 16, flex: 1 },
  tipTitle: { ...type.title, fontSize: 20, lineHeight: 25, fontFamily: handFont },
  tipDescription: { ...type.body, fontSize: 16, lineHeight: 23, fontFamily: handFont, marginTop: 7, flex: 1 },
  labelPill: { alignSelf: 'flex-start', backgroundColor: greenPale, borderWidth: 1, borderColor: '#C8D8BC', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 5, marginTop: 12 },
  labelPillText: { ...type.body, color: '#426633', fontFamily: handFont, fontSize: 14 },

  recipeCard: { borderWidth: 1.3, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden' },
  timePill: { position: 'absolute', left: 10, top: 10, minHeight: 36, borderRadius: 18, backgroundColor: 'rgba(255,252,246,0.94)', borderWidth: 1.2, borderColor: color.divider, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { ...type.body, fontFamily: handFont, fontSize: 15 },
  recipeBody: { padding: 16 },
  recipeTitle: { ...type.title, fontSize: 20, lineHeight: 25, fontFamily: handFont },
  recipeDescription: { ...type.body, fontSize: 16, lineHeight: 23, fontFamily: handFont, marginTop: 7 },
  recipeMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 13 },
  recipeMeta: { ...type.body, fontFamily: handFont, fontSize: 15, marginRight: 8 },

  tipBanner: { marginTop: 18, borderWidth: 1.3, borderColor: '#CDD9C4', borderRadius: 18, backgroundColor: greenPale, minHeight: 108, paddingHorizontal: 20, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', gap: 18 },
  tipBannerStack: { flexDirection: 'column', alignItems: 'stretch' },
  tipBannerCopy: { flex: 1 },
  tipBannerTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 26 },
  tipBannerText: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 4 },
  bannerButton: { minHeight: 56, borderWidth: 1.4, borderColor: color.divider, borderRadius: 14, backgroundColor: color.surface, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  bannerButtonText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17 },

  knowledgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  knowledgeCard: { minHeight: 150, borderWidth: 1.3, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  knowledgeCopy: { flex: 1, alignSelf: 'stretch' },
  knowledgeTitle: { ...type.title, fontFamily: handFont, fontSize: 17, lineHeight: 24 },
  knowledgeBody: { ...type.body, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 6, flex: 1 },
  readingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 9 },
  bookGlyph: { fontSize: 17, color: color.ink },
  readingText: { ...type.muted, fontFamily: handFont, fontSize: 13 },

  bottomNav: { marginTop: 26, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, paddingVertical: 12, paddingHorizontal: 10, flexDirection: 'row', justifyContent: 'space-between' },
  bottomItem: { flex: 1, alignItems: 'center', gap: 4 },
  bottomIcon: { minHeight: 32, justifyContent: 'center' },
  bottomLabel: { ...type.body, fontFamily: handFont, fontSize: 12, textAlign: 'center' },
  bottomLabelActive: { color: '#426633', fontWeight: '700' },
  bottomUnderline: { marginTop: 3, height: 3, width: 48, borderRadius: 4, backgroundColor: green },
  bottomUnderlineSpacer: { marginTop: 3, height: 3, width: 48 },
  pressed: { opacity: 0.84 },
});
