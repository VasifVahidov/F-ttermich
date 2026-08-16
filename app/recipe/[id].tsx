import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { matchRecipes, type MatchReason } from '@/domain/matching/matcher';
import { urgencyByIngredient } from '@/domain/expiry/expiry';
import { shoppingItemsForMissingRecipeIngredients } from '@/domain/shopping/shoppingList';
import { color, radius, space, type } from '@/design/tokens';
import { ArrowBack, Chevron } from '@/illustrations/icons';
import { BasketIcon, ChefHatIcon, DownloadIcon, HomeIcon, LeafIcon, MoreIcon } from '@/illustrations/HomeArt';
import { BookmarkIcon, PeopleIcon, PotPanIcon } from '@/illustrations/ResultsArt';
import {
  DetailCat,
  MetaCookIcon,
  MetaDifficultyIcon,
  MetaPrepIcon,
  MetaTimeIcon,
  NoteBoxIcon,
  OnionPair,
  PotCharacter,
  RecipeHeroCook,
  StatusPillIcon,
} from '@/illustrations/RecipeDetailArt';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const mobile = width < 600;
  const compact = width < 850;
  const { lang, ingredients, recipes, ingredientById, pantry, settings, taste, history, cookingSessions, toggleSaved, saved, addShoppingItems } = useAppState();
  const s = stringsFor(lang);
  const [shoppingNotice, setShoppingNotice] = useState(false);
  const recipe = recipes.find((r) => r.id === id);

  const match = useMemo(() => {
    if (!recipe) return null;
    const todayIso = new Date().toISOString().slice(0, 10);
    const availableIds = new Set(pantry.map((b) => b.ingredientId));
    const urgency = urgencyByIngredient(pantry, (i) => ingredientById.get(i), todayIso);
    return matchRecipes([recipe], {
      availableIds,
      urgency,
      constraints: {},
      settings: { allergens: settings.allergens, dietTags: settings.dietTags },
      taste,
      history,
    })[0];
  }, [recipe, pantry, ingredientById, settings, taste, history]);

  if (!recipe) {
    return (
      <AppBackground>
        <Text style={type.h2}>—</Text>
      </AppBackground>
    );
  }

  const isSaved = saved.has(recipe.id);
  const activeSession = cookingSessions.find((session) => session.recipeId === recipe.id);
  const missingShoppingItems = shoppingItemsForMissingRecipeIngredients({ recipe, pantry, ingredients, lang });
  const total = recipe.prepMin + recipe.cookMin;
  const cuisine = recipe.cuisine?.[lang] ?? 'Alltag';
  const difficulty = recipe.difficulty === 'easy' ? s.easy : s.medium;
  const stepsPreview = recipe.steps.slice(0, 3);
  const required = recipe.ingredients.filter((i) => i.required);
  const optional = recipe.ingredients.filter((i) => !i.required);
  const availableSet = new Set(pantry.map((b) => b.ingredientId));
  const requiredText = match && match.missingRequired.length === 0 ? 'Du hast alles.' : `${required.filter((ri) => availableSet.has(ri.ingredientId)).length}/${required.length} da`;

  return (
    <AppBackground>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/results'))}
          accessibilityRole="button"
          style={({ pressed }) => [styles.darkSquare, pressed && styles.pressed]}
        >
          <ArrowBack size={24} stroke={color.onCharcoal} />
        </Pressable>
        <View style={styles.topRightButtons}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => void toggleSaved(recipe.id)}>
            <BookmarkIcon size={24} />
          </Pressable>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]}>
            <MoreIcon size={22} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.heroSection, compact && styles.heroSectionCompact]}>
        <RecipeHeroCook width={mobile ? 190 : 250} />
        <View style={styles.heroCopy}>
          <Text style={styles.title}>{recipe.title[lang]}</Text>
          <Text style={styles.subtitle}>{difficulty} · {cuisine}</Text>
          <View style={styles.statusPill}>
            <StatusPillIcon size={22} />
            <Text style={styles.statusPillText}>{requiredText}</Text>
          </View>
          {match && match.reasons.length > 0 ? (
            <Text style={styles.whyFits}>{reasonLabel(match.reasons[0], s)}</Text>
          ) : null}
        </View>
      </View>

      <View style={[styles.metaBand, compact && styles.metaBandCompact]}>
        <MetaCol icon={<MetaTimeIcon size={28} />} value={`${total} Min.`} label="Gesamt" />
        <MetaCol icon={<MetaPrepIcon size={28} />} value={`${recipe.prepMin} Min.`} label="Zubereitung" />
        <MetaCol icon={<MetaCookIcon size={28} />} value={`${recipe.cookMin} Min.`} label="Kochen" />
        <MetaCol icon={<PeopleIcon size={28} />} value={recipe.baseServings > 1 ? `2–${recipe.baseServings}` : '1'} label="Portionen" />
        <MetaCol icon={<MetaDifficultyIcon size={28} />} value={difficulty} label="Schwierigkeit" />
      </View>

      <View style={styles.ingredientsCard}>
        <View style={[styles.ingredientsCols, compact && styles.ingredientsColsCompact]}>
          <View style={styles.ingColLeft}>
            <Text style={styles.cardHeading}>Zutaten, die du hast</Text>
            <View style={styles.ingList}>
              {required.map((ri) => {
                const ing = ingredientById.get(ri.ingredientId);
                const label = ing?.names[lang]?.one ?? ri.ingredientId;
                const available = availableSet.has(ri.ingredientId);
                return (
                  <View key={ri.ingredientId} style={styles.ingRow}>
                    <View style={[styles.ingBullet, available ? styles.ingBulletActive : styles.ingBulletInactive]}>
                      {available ? <Text style={styles.ingBulletCheck}>✓</Text> : null}
                    </View>
                    <Text style={styles.ingRowText}>{label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          {!compact ? <View style={styles.vertDash} /> : null}
          <View style={styles.ingColRight}>
            <Text style={styles.cardHeading}>Optional (gut, wenn da)</Text>
            <View style={styles.optionalWrap}>
              <View style={{ flex: 1 }}>
                {optional.length > 0 ? optional.slice(0, 5).map((ri) => {
                  const ing = ingredientById.get(ri.ingredientId);
                  const label = ing?.names[lang]?.one ?? ri.ingredientId;
                  return <Text key={ri.ingredientId} style={styles.optionalText}>• {label}</Text>;
                }) : <Text style={styles.optionalText}>• Nichts extra nötig</Text>}
              </View>
              {!mobile ? <DetailCat width={120} /> : null}
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.actionRow, mobile && styles.actionRowMobile]}>
        <Pressable style={({ pressed }) => [styles.primaryAction, pressed && styles.darkPressed]} onPress={() => router.push({ pathname: '/cook/[id]', params: { id: recipe.id } })}>
          <PotPanIcon kind="pot" size={18} />
          <Text style={styles.primaryActionText}>{activeSession ? 'Weiterkochen' : 'Kochen starten'}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
          onPress={async () => {
            if (missingShoppingItems.length) {
              await addShoppingItems(missingShoppingItems);
              setShoppingNotice(true);
              return;
            }
            router.push('/shopping');
          }}
        >
          <Text style={styles.secondaryActionText}>{missingShoppingItems.length ? `Fehlendes kaufen (${missingShoppingItems.length})` : 'Einkaufsliste'}</Text>
        </Pressable>
      </View>

      {shoppingNotice ? (
        <Pressable style={styles.shoppingNotice} onPress={() => router.push('/shopping')}>
          <Text style={styles.shoppingNoticeText}>{lang === 'de' ? 'Fehlende Zutaten wurden hinzugefügt. Einkaufsliste öffnen →' : 'Missing ingredients were added. Open shopping list →'}</Text>
        </Pressable>
      ) : null}

      <View style={[styles.stepsHeader, mobile && styles.stepsHeaderMobile]}>
        <Text style={styles.stepsTitle}>Schritt für Schritt</Text>
        <View style={styles.scalePill}>
          <Text style={styles.scalePillText}>Herdskala: {settings.stoveScale}</Text>
          <Chevron size={14} stroke={color.ink} />
        </View>
      </View>

      <View style={styles.stepCardsWrap}>
        {stepsPreview.map((step, idx) => (
          <StepCard
            key={step.id}
            stepNumber={idx + 1}
            title={step.title[lang]}
            text={step.text[lang]}
            duration={step.durationSec ? Math.max(1, Math.round(step.durationSec / 60)) : undefined}
            tip={step.cue?.[lang]}
            art={idx === 0 ? <PotCharacter width={mobile ? 130 : 180} /> : idx === 1 ? <OnionPair width={mobile ? 130 : 166} /> : <PotCharacter width={mobile ? 130 : 180} />}
            compact={compact}
          />
        ))}
      </View>

      <View style={[styles.stepFooterCard, mobile && styles.stepFooterCardMobile]}>
        <Pressable style={({ pressed }) => [styles.footerOutlineBtn, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={18} stroke={color.ink} />
          <Text style={styles.footerBtnText}>Zurück</Text>
        </Pressable>
        <View style={styles.footerMiddle}>
          <Text style={styles.footerMiddleText}>Schritt 1 von {recipe.steps.length}</Text>
          <View style={styles.footerProgressTrack}>
            <View style={[styles.footerProgressFill, { width: `${(1 / recipe.steps.length) * 100}%` }]} />
          </View>
        </View>
        <Pressable style={({ pressed }) => [styles.footerOutlineBtn, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/cook/[id]', params: { id: recipe.id } })}>
          <Text style={styles.footerBtnText}>Weiter</Text>
          <Chevron size={18} stroke={color.ink} />
        </Pressable>
      </View>

      <AppBottomNav active="home" />
    </AppBackground>
  );
}

function StepCard({
  stepNumber,
  title,
  text,
  duration,
  tip,
  art,
  compact,
}: {
  stepNumber: number;
  title: string;
  text: string;
  duration?: number;
  tip?: string;
  art: ReactNode;
  compact: boolean;
}) {
  const bulletLines = splitBullets(text).slice(0, 7);
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepTopRow}>
        <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>{stepNumber}</Text></View>
        <Text style={styles.stepTitle}>{title}</Text>
      </View>
      <View style={[styles.stepContentRow, compact && styles.stepContentRowCompact]}>
        <View style={styles.stepTextCol}>
          {bulletLines.map((line, idx) => (
            <Text key={idx} style={styles.stepLine}>• {line}</Text>
          ))}
        </View>
        <View style={[styles.stepArtCol, compact && styles.stepArtColCompact]}>{art}</View>
      </View>
      <View style={styles.stepBottomRow}>
        {tip ? (
          <View style={styles.tipBox}>
            <NoteBoxIcon size={18} />
            <Text style={styles.tipText}>Tipp: {tip}</Text>
          </View>
        ) : <View />}
        {duration ? <Text style={styles.durationText}>ca. {duration} Min.</Text> : null}
      </View>
    </View>
  );
}

function MetaCol({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <View style={styles.metaCol}>
      <View style={styles.metaIconWrap}>{icon}</View>
      <Text style={styles.metaValue}>{value}</Text>
      <Text style={styles.metaLabel}>{label}</Text>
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

function splitBullets(text: string) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function reasonLabel(r: MatchReason, s: ReturnType<typeof stringsFor>): string {
  switch (r.key) {
    case 'allMainIngredients': return s.reasonAllMain;
    case 'coverage': return s.reasonCoverage(Number(r.params?.pct ?? 0));
    case 'missing': return s.reasonMissing(Number(r.params?.count ?? 0));
    case 'missingWithSub': return s.reasonMissingSub(Number(r.params?.count ?? 0));
    case 'usesExpiring': return s.reasonExpiring(Number(r.params?.count ?? 0));
    case 'onePan': return s.reasonOnePan;
    case 'onePot': return s.reasonOnePot;
    case 'quick': return s.reasonQuick(Number(r.params?.min ?? 0));
    case 'fewDishes': return s.reasonFewDishes;
    case 'likedSimilar': return s.reasonLiked;
    case 'dislikedBefore': return s.reasonDisliked;
    case 'recentlyCooked': return s.reasonRecent;
    case 'likedIngredients': return s.reasonLikedIngredients;
  }
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },

  heroSectionCompact: { flexDirection: 'column', alignItems: 'center' },
  metaBandCompact: { flexWrap: 'wrap', gap: 12 },
  ingredientsColsCompact: { flexDirection: 'column' },
  actionRowMobile: { flexDirection: 'column', alignItems: 'stretch' },
  stepsHeaderMobile: { alignItems: 'flex-start', flexDirection: 'column', gap: 10 },
  stepContentRowCompact: { flexDirection: 'column' },
  stepArtColCompact: { width: '100%' },
  stepFooterCardMobile: { flexWrap: 'wrap', justifyContent: 'center' },
  bottomNavMobile: { paddingHorizontal: 2 },
  topRightButtons: { flexDirection: 'row', gap: space.md },
  darkSquare: {
    width: 52,
    height: 52,
    backgroundColor: color.charcoal,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightSquare: {
    width: 52,
    height: 52,
    backgroundColor: color.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.6,
    borderColor: color.ink,
  },
  pressed: { opacity: 0.82 },
  darkPressed: { opacity: 0.86 },
  heroSection: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  heroCopy: { flex: 1, paddingTop: 10 },
  title: { ...type.title, fontSize: 26, lineHeight: 32, fontFamily: handFont },
  subtitle: { ...type.bodyBig, fontFamily: handFont, marginTop: 10 },
  statusPill: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: color.divider,
    borderRadius: 14,
    backgroundColor: color.surface,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  statusPillText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  whyFits: { ...type.muted, color: color.ink, marginTop: 10, fontFamily: handFont },
  metaBand: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1.6,
    borderTopColor: color.divider,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaCol: { flexGrow: 1, flexBasis: 110, alignItems: 'center', gap: 5 },
  metaIconWrap: { minHeight: 32, justifyContent: 'center' },
  metaValue: { ...type.bodyBig, fontSize: 17, fontFamily: handFont, textAlign: 'center' },
  metaLabel: { ...type.muted, fontSize: 13, color: color.ink, fontFamily: handFont, textAlign: 'center' },
  ingredientsCard: {
    marginTop: 18,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 16,
  },
  ingredientsCols: { flexDirection: 'row', gap: 16 },
  ingColLeft: { flex: 1.05 },
  ingColRight: { flex: 1.15 },
  vertDash: { width: 1, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: color.divider },
  cardHeading: { ...type.h2, fontFamily: handFont, fontSize: 18, marginBottom: 10 },
  ingList: { gap: 8 },
  ingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ingBullet: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.6,
    borderColor: color.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingBulletActive: { backgroundColor: color.surface },
  ingBulletInactive: { backgroundColor: color.paper },
  ingBulletCheck: { fontSize: 12, fontWeight: '700', color: color.ink },
  ingRowText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  optionalWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  optionalText: { ...type.body, fontFamily: handFont, fontSize: 16, marginBottom: 8 },
  actionRow: { marginTop: 18, flexDirection: 'row', gap: 16, alignItems: 'center' },
  primaryAction: {
    flex: 1,
    width: '100%',
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: color.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryActionText: { color: color.onCharcoal, fontSize: 18, fontWeight: '700', fontFamily: handFont },
  secondaryAction: {
    minHeight: 54,
    width: '100%',
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1.6,
    borderColor: color.ink,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  shoppingNotice: { marginTop: 10, borderWidth: 1.3, borderColor: color.ink, borderRadius: 14, backgroundColor: color.warnBg, paddingHorizontal: 14, paddingVertical: 11 },
  shoppingNoticeText: { ...type.body, fontFamily: handFont, fontSize: 14, fontWeight: '700' },
  stepsHeader: { marginTop: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepsTitle: { ...type.title, fontSize: 23, fontFamily: handFont },
  scalePill: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: color.ink,
    borderRadius: 14,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scalePillText: { ...type.body, fontFamily: handFont, fontSize: 15 },
  stepCardsWrap: { gap: 14, marginTop: 12 },
  stepCard: {
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 18,
    backgroundColor: color.surface,
    padding: 16,
    gap: 10,
  },
  stepTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: color.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: { color: color.onCharcoal, fontSize: 20, fontWeight: '700' },
  stepTitle: { ...type.title, fontSize: 21, fontFamily: handFont, flex: 1 },
  stepContentRow: { flexDirection: 'row', gap: 10 },
  stepTextCol: { flex: 1, gap: 4, paddingTop: 2 },
  stepLine: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 24 },
  stepArtCol: { width: 200, alignItems: 'center', justifyContent: 'center' },
  stepBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  tipBox: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: color.divider,
    borderRadius: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipText: { ...type.body, fontFamily: handFont, fontSize: 15, flex: 1 },
  durationText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  stepFooterCard: {
    marginTop: 14,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 18,
    backgroundColor: color.surface,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  footerOutlineBtn: {
    minHeight: 46,
    minWidth: 112,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: color.ink,
    borderRadius: 14,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  footerBtnText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  footerMiddle: { flex: 1, alignItems: 'center', gap: 8 },
  footerMiddleText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  footerProgressTrack: {
    width: '80%',
    height: 10,
    borderRadius: 999,
    borderWidth: 1.4,
    borderColor: color.ink,
    overflow: 'hidden',
    backgroundColor: color.paper,
  },
  footerProgressFill: { height: '100%', backgroundColor: color.ink },
  bottomNav: {
    marginTop: 14,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    paddingVertical: 12,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomItem: { flex: 1, alignItems: 'center', gap: 4 },
  bottomIcon: { minHeight: 32, justifyContent: 'center' },
  bottomLabel: { ...type.body, fontFamily: handFont, fontSize: 12, textAlign: 'center' },
  bottomLabelActive: { fontWeight: '700' },
  bottomUnderline: { marginTop: 3, height: 3, width: 48, borderRadius: 4, backgroundColor: color.ink },
  bottomUnderlineSpacer: { marginTop: 3, height: 3, width: 48 },
});
