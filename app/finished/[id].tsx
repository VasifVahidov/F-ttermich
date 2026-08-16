import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { FutterButton } from '@/components/FutterButton';
import { FutterDialog } from '@/components/FutterDialog';
import { useAppState } from '@/state/AppState';
import { color, radius, space, type } from '@/design/tokens';
import { proposeDeductions } from '@/domain/pantry/deduction';
import { calculateRecipeNutrition } from '@/domain/cooking/nutrition';
import { historyUsageFromDeductions, scoreToTasteRating, summarizeRecipeHistory } from '@/domain/cooking/session';
import { ArrowBack } from '@/illustrations/icons';
import { BasketIcon, ChefHatIcon, MoreIcon } from '@/illustrations/HomeArt';
import { BookmarkIcon, IngredientDoodle, MoreTileIcon, PeopleIcon, TinyPotato } from '@/illustrations/ResultsArt';
import { DishPhotoCard, DonePotatoHero, FaceIcon, ListIcon, ShareIcon } from '@/illustrations/FinishedArt';
import type { HistoryEntry, RecipeFeedbackScore } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function FinishedScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 920;
  const mobile = width < 600;
  const { id, historyId } = useLocalSearchParams<{ id: string; historyId?: string }>();
  const fallbackHistoryId = useMemo(() => historyId ?? `history-${id ?? 'recipe'}-${Date.now()}`, [historyId, id]);
  const {
    recipes, ingredientById, ingredientKnowledgeById, lang, saved, toggleSaved,
    pantry, history, rateRecipe, recordCooked, removeBatch, addBatch,
  } = useAppState();
  const recipe = recipes.find((r) => r.id === id);
  const historyEntry = history.find((entry) => entry.id === historyId)
    ?? history.filter((entry) => entry.recipeId === id).sort((a, b) => b.cookedAt.localeCompare(a.cookedAt))[0];
  const [selectedMood, setSelectedMood] = useState<'awful' | 'meh' | 'okay' | 'good' | 'love' | null>(() => moodFromScore(historyEntry?.feedbackScore));
  const [notes, setNotes] = useState(historyEntry?.notes ?? '');
  const [askAdjust, setAskAdjust] = useState(false);

  useEffect(() => {
    if (!historyEntry) return;
    setSelectedMood(moodFromScore(historyEntry.feedbackScore));
    setNotes(historyEntry.notes ?? '');
  }, [historyEntry?.id]);

  const nutrients = useMemo(
    () => recipe ? calculateRecipeNutrition(recipe, ingredientKnowledgeById, historyEntry?.servings ?? recipe.baseServings) : null,
    [recipe, ingredientKnowledgeById, historyEntry?.servings],
  );
  const historySummary = useMemo(() => summarizeRecipeHistory(history, id ?? ''), [history, id]);
  const deductions = useMemo(
    () => recipe ? proposeDeductions(recipe, historyEntry?.servings ?? recipe.baseServings, pantry) : [],
    [recipe, historyEntry?.servings, pantry],
  );

  if (!recipe) {
    return (
      <AppBackground bottomNav={<AppBottomNav active="home" />}>
        <Text style={type.h2}>—</Text>
      </AppBackground>
    );
  }

  const requiredIngredients = recipe.ingredients.filter((ri) => ri.required).slice(0, 6);
  const savedNow = saved.has(recipe.id);
  const totalMin = recipe.prepMin + recipe.cookMin;
  const currentEntry: HistoryEntry = historyEntry ?? {
    id: fallbackHistoryId,
    recipeId: recipe.id,
    cookedAt: new Date().toISOString(),
    servings: recipe.baseServings,
    recipeTitleSnapshot: { ...recipe.title },
    packId: recipe.packId,
  };

  const saveFeedback = async (score: RecipeFeedbackScore, mood: 'awful' | 'meh' | 'okay' | 'good' | 'love') => {
    setSelectedMood(mood);
    const rating = scoreToTasteRating(score);
    const updated: HistoryEntry = {
      ...currentEntry,
      feedbackScore: score,
      rating,
      notes: notes.trim() || undefined,
    };
    await recordCooked(updated);
    await rateRecipe(recipe, rating);
  };

  const saveNotes = async () => {
    await recordCooked({ ...currentEntry, notes: notes.trim() || undefined });
  };

  const applyPantryDeductions = async () => {
    for (const deduction of deductions) {
      if (!deduction.batchId) continue;
      if (deduction.mode === 'remove') {
        await removeBatch(deduction.batchId);
        continue;
      }
      if (deduction.mode !== 'auto' || deduction.take == null) continue;
      const batch = pantry.find((item) => item.id === deduction.batchId);
      if (!batch || batch.quantity == null) continue;
      const quantity = Math.max(0, batch.quantity - deduction.take);
      if (quantity <= 0) await removeBatch(batch.id);
      else await addBatch({ ...batch, quantity, updatedAt: new Date().toISOString() });
    }
    await recordCooked({
      ...currentEntry,
      pantryAdjusted: true,
      ingredientUsage: historyUsageFromDeductions(deductions, (item) => item.mode === 'auto' || item.mode === 'remove'),
    });
    setAskAdjust(false);
  };

  const shareRecipe = async () => {
    try {
      await Share.share({
        title: recipe.title[lang],
        message: `${recipe.title[lang]} — ${recipe.description[lang]}\nFütterMich`,
      });
    } catch {
      // Sharing can be unavailable in some web previews; the rest stays usable.
    }
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="home" />}>
      <View style={styles.topBar}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace(`/recipe/${recipe.id}`))} style={({ pressed }) => [styles.darkSquare, pressed && styles.pressed]}>
          <ArrowBack size={24} stroke={color.onCharcoal} />
        </Pressable>
        <View style={styles.topRightButtons}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => void toggleSaved(recipe.id)}>
            <BookmarkIcon size={24} />
          </Pressable>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}>
            <MoreIcon size={22} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.heroSection, !wide && styles.heroSectionStack]}>
        <View style={styles.heroLeft}>
          <Text style={[styles.doneTitle, mobile && styles.doneTitleMobile]}>{lang === 'de' ? 'Fertig!' : 'Done!'}</Text>
          <Text style={styles.doneSubtitle}>{lang === 'de' ? 'Guten Appetit!' : 'Enjoy your meal!'}</Text>
          <DonePotatoHero width={mobile ? 130 : wide ? 290 : Math.min(240, width - 48)} />
        </View>
        <View style={styles.heroRight}>
          <DishPhotoCard width={wide ? 560 : Math.max(280, Math.min(560, width - 32))} />
        </View>
      </View>

      <View style={[styles.infoRow, !wide && styles.infoRowStack]}>
        <View style={styles.recipeCol}>
          <Text style={styles.recipeTitle}>{recipe.title[lang]}</Text>
          <View style={styles.starRow}>
            <Text style={styles.stars}>{historySummary.averageScore ? renderStars(historySummary.averageScore) : '☆☆☆☆☆'}</Text>
            <Text style={styles.starCount}>{historySummary.ratedCount ? `(${historySummary.ratedCount})` : (lang === 'de' ? 'Deine erste Bewertung' : 'Your first rating')}</Text>
          </View>
          <Text style={styles.recipeDesc}>{recipe.description[lang]}</Text>
        </View>
        <View style={[styles.metricsCol, !wide && styles.metricsColCompact]}>
          <MetricItem icon={<ClockCircle />} top={currentEntry.durationSec ? formatDuration(currentEntry.durationSec) : `${totalMin} Min.`} bottom={currentEntry.durationSec ? (lang === 'de' ? 'Tatsächlich' : 'Actual') : (lang === 'de' ? 'Gesamtzeit' : 'Total time')} />
          <MetricItem icon={<PeopleIcon size={28} />} top={`${currentEntry.servings}`} bottom={lang === 'de' ? 'Portionen' : 'Servings'} />
          <MetricItem icon={<BarsIcon />} top={recipe.difficulty === 'easy' ? (lang === 'de' ? 'Einfach' : 'Easy') : (lang === 'de' ? 'Mittel' : 'Medium')} bottom={lang === 'de' ? 'Schwierigkeit' : 'Difficulty'} />
        </View>
      </View>

      <View style={[styles.nutritionCard, !wide && styles.nutritionCardStack]}>
        <View style={styles.nutritionMain}>
          <Text style={styles.sectionTitle}>{lang === 'de' ? 'Nährwerte pro Portion (ca.)' : 'Nutrition per serving (approx.)'}</Text>
          <View style={[styles.nutrientRow, mobile && styles.nutrientRowMobile]}>
            <NutrientItem value={formatNutrient(nutrients?.energyKcal)} label="kcal" />
            <Divider />
            <NutrientItem value={formatNutrient(nutrients?.proteinG, ' g')} label={lang === 'de' ? 'Protein' : 'Protein'} />
            <Divider />
            <NutrientItem value={formatNutrient(nutrients?.fatG, ' g')} label={lang === 'de' ? 'Fett' : 'Fat'} />
            <Divider />
            <NutrientItem value={formatNutrient(nutrients?.carbohydratesG, ' g')} label={lang === 'de' ? 'Kohlenhydrate' : 'Carbs'} />
            <Divider />
            <NutrientItem value={formatNutrient(nutrients?.fiberG, ' g')} label={lang === 'de' ? 'Ballaststoffe' : 'Fiber'} />
          </View>
        </View>
        <Pressable style={({ pressed }) => [styles.detailsBtn, mobile && styles.detailsBtnMobile, pressed && styles.pressed]} onPress={() => router.push(`/recipe/${recipe.id}`)}>
          <ListIcon size={28} />
          <View>
            <Text style={styles.detailsBtnText}>{lang === 'de' ? 'Details' : 'View'}</Text>
            <Text style={styles.detailsBtnText}>{lang === 'de' ? 'anzeigen' : 'details'}</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.ingredientsCard}>
        <Text style={styles.sectionTitle}>{lang === 'de' ? 'Verwendete Zutaten' : 'Ingredients used'}</Text>
        <View style={styles.ingredientsRow}>
          {requiredIngredients.map((ri) => {
            const ing = ingredientById.get(ri.ingredientId);
            const label = ing?.names[lang]?.one ?? ri.ingredientId;
            const kind = ingredientKind(ri.ingredientId);
            return (
              <View key={ri.ingredientId} style={styles.ingredientItem}>
                <IngredientDoodle kind={kind} size={mobile ? 46 : 58} />
                <View style={styles.ingredientCheck}><Text style={styles.ingredientCheckText}>✓</Text></View>
                <Text style={styles.ingredientLabel}>{label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.nextSection}>
        <Text style={styles.sectionTitle}>{lang === 'de' ? 'Was als Nächstes?' : 'What next?'}</Text>
        <View style={[styles.actionGrid, !wide && styles.actionGridStack]}>
          <ActionCard icon={<ChefHatCardIcon />} title={lang === 'de' ? 'Ähnliches kochen' : 'Cook something similar'} line1={lang === 'de' ? 'Neue Ideen' : 'Discover new'} line2={lang === 'de' ? 'entdecken' : 'ideas'} onPress={() => router.push('/results')} />
          <ActionCard
            icon={<BasketCardIcon />}
            title={currentEntry.pantryAdjusted ? 'Vorrat angepasst' : 'Vorrat anpassen'}
            line1={currentEntry.pantryAdjusted ? 'Verbrauch wurde' : 'Verwendete Mengen'}
            line2={currentEntry.pantryAdjusted ? 'bereits gespeichert' : 'jetzt abziehen'}
            onPress={() => currentEntry.pantryAdjusted ? router.push('/pantry') : setAskAdjust(true)}
          />
          <ActionCard icon={<SaveCardIcon active={savedNow} />} title={lang === 'de' ? 'Rezept speichern' : 'Save recipe'} line1={lang === 'de' ? 'Für später' : 'Keep it'} line2={lang === 'de' ? 'behalten' : 'for later'} onPress={() => void toggleSaved(recipe.id)} />
          <ActionCard icon={<ShareIcon size={34} />} title={lang === 'de' ? 'Teilen' : 'Share'} line1={lang === 'de' ? 'Mit Freunden' : 'Send to'} line2={lang === 'de' ? 'teilen' : 'friends'} onPress={() => void shareRecipe()} />
        </View>
      </View>

      <View style={[styles.feedbackCard, !wide && styles.feedbackCardStack]}>
        <View style={styles.feedbackIntro}>
          <TinyPotato size={60} />
          <View style={styles.feedbackTextWrap}>
            <Text style={styles.feedbackTitle}>{lang === 'de' ? 'Hat es geschmeckt?' : 'How was it?'}</Text>
            <Text style={styles.feedbackBody}>{lang === 'de' ? 'Dein Feedback hilft, FütterMich besser zu machen.' : 'Your feedback helps FütterMich improve.'}</Text>
          </View>
        </View>
        <View style={styles.feedbackOptions}>
          <MoodButton mood="awful" label={lang === 'de' ? 'Schrecklich' : 'Awful'} active={selectedMood === 'awful'} onPress={() => saveFeedback(1, 'awful')} />
          <MoodButton mood="meh" label={lang === 'de' ? 'Naja' : 'Meh'} active={selectedMood === 'meh'} onPress={() => saveFeedback(2, 'meh')} />
          <MoodButton mood="okay" label="Okay" active={selectedMood === 'okay'} onPress={() => saveFeedback(3, 'okay')} />
          <MoodButton mood="good" label={lang === 'de' ? 'Gut' : 'Good'} active={selectedMood === 'good'} onPress={() => saveFeedback(4, 'good')} />
          <MoodButton mood="love" label={lang === 'de' ? 'Lecker!' : 'Loved it!'} active={selectedMood === 'love'} onPress={() => saveFeedback(5, 'love')} />
        </View>
        <View style={styles.noteRow}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={notes}
            onChangeText={setNotes}
            onBlur={() => void saveNotes()}
            placeholder={lang === 'de' ? 'Private Notiz, z. B. nächstes Mal mehr Gewürz' : 'Private note, e.g. more seasoning next time'}
            placeholderTextColor={color.muted}
            multiline
            style={styles.noteInput}
          />
          <Pressable style={({ pressed }) => [styles.noteSaveButton, pressed && styles.pressed]} onPress={() => void saveNotes()}>
            <Text style={styles.noteSaveText}>{lang === 'de' ? 'Notiz speichern' : 'Save note'}</Text>
          </Pressable>
        </View>
      </View>

      <FutterDialog
        visible={askAdjust}
        onDismiss={() => setAskAdjust(false)}
        title={lang === 'de' ? 'Vorrat anpassen?' : 'Adjust pantry?'}
        body={deductions.length ? deductions.slice(0, 8).map((item) => deductionLabel(item, ingredientById, lang)).join('\n') : (lang === 'de' ? 'Für dieses Rezept sind keine automatisch passenden Mengen im Vorrat hinterlegt.' : 'No matching pantry quantities are available to deduct automatically for this recipe.')}
        actions={
          <>
            <FutterButton label={lang === 'de' ? 'Später' : 'Later'} variant="outline" onPress={() => setAskAdjust(false)} />
            <FutterButton label={lang === 'de' ? 'Vorrat anpassen' : 'Adjust pantry'} onPress={() => void applyPantryDeductions()} disabled={!deductions.some((item) => item.mode === 'auto' || item.mode === 'remove')} />
          </>
        }
      />
    </AppBackground>
  );
}

function MetricItem({ icon, top, bottom }: { icon: ReactNode; top: string; bottom: string }) {
  return (
    <View style={styles.metricItem}>
      <View style={styles.metricIcon}>{icon}</View>
      <Text style={styles.metricTop}>{top}</Text>
      <Text style={styles.metricBottom}>{bottom}</Text>
    </View>
  );
}

function NutrientItem({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.nutrientItem}>
      <Text style={styles.nutrientValue}>{value}</Text>
      <Text style={styles.nutrientLabel}>{label}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

function ActionCard({ icon, title, line1, line2, onPress }: { icon: ReactNode; title: string; line1: string; line2: string; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.actionIconWrap}>{icon}</View>
      <View style={styles.actionTextWrap}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionLine}>{line1}</Text>
        <Text style={styles.actionLine}>{line2}</Text>
      </View>
    </Pressable>
  );
}

function MoodButton({ mood, label, active, onPress }: { mood: 'awful' | 'meh' | 'okay' | 'good' | 'love'; label: string; active?: boolean; onPress: () => void | Promise<void> }) {
  return (
    <Pressable style={({ pressed }) => [styles.moodButton, active && styles.moodButtonActive, pressed && styles.pressed]} onPress={() => void onPress()}>
      <FaceIcon mood={mood} size={54} />
      <Text style={styles.moodLabel}>{label}</Text>
    </Pressable>
  );
}

function moodFromScore(score?: RecipeFeedbackScore): 'awful' | 'meh' | 'okay' | 'good' | 'love' | null {
  if (score === 1) return 'awful';
  if (score === 2) return 'meh';
  if (score === 3) return 'okay';
  if (score === 4) return 'good';
  if (score === 5) return 'love';
  return null;
}

function renderStars(score: number): string {
  const full = Math.max(0, Math.min(5, Math.round(score)));
  return `${'★'.repeat(full)}${'☆'.repeat(5 - full)}`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} Min.`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} Std. ${rest} Min.` : `${hours} Std.`;
}

function formatNutrient(value?: number, suffix = ''): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${value.toLocaleString('de-DE', { maximumFractionDigits: 1 })}${suffix}`;
}

function deductionLabel(
  item: { ingredientId: string; take?: number; unit?: string; mode: 'auto' | 'ask' | 'remove' },
  ingredientById: { get(key: string): { names: Record<'de' | 'en', { one: string }> } | undefined },
  lang: 'de' | 'en',
): string {
  const name = ingredientById.get(item.ingredientId)?.names[lang]?.one ?? item.ingredientId;
  if (item.mode === 'ask') return `${name}: Menge bitte später prüfen`;
  if (item.mode === 'remove') return `${name}: Packung aufgebraucht`;
  return `${name}: −${item.take ?? 0} ${item.unit ?? ''}`.trim();
}

function ingredientKind(id: string) {
  if (id.includes('rice')) return 'rice';
  if (id.includes('onion')) return 'onion';
  if (id.includes('carrot')) return 'carrot';
  if (id.includes('garlic')) return 'garlic';
  if (id.includes('egg')) return 'egg';
  if (id.includes('oil')) return 'oil';
  if (id.includes('salt')) return 'salt';
  return id;
}

function ClockCircle() {
  return <View style={styles.clockCircle}><Text style={styles.clockGlyph}>◷</Text></View>;
}

function BarsIcon() {
  return (
    <View style={styles.barsWrap}>
      <View style={[styles.bar, { height: 12 }]} />
      <View style={[styles.bar, { height: 18 }]} />
      <View style={[styles.bar, { height: 26 }]} />
    </View>
  );
}

function ChefHatCardIcon() {
  return <ChefHatIcon size={38} />;
}

function BasketCardIcon() {
  return <BasketIcon size={38} />;
}

function SaveCardIcon({ active }: { active?: boolean }) {
  return (
    <View style={styles.saveIconWrap}>
      <BookmarkIcon size={32} />
      {active ? <View style={styles.saveTick}><Text style={styles.saveTickText}>✓</Text></View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  doneTitleMobile: { fontSize: 34, lineHeight: 40 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  topRightButtons: { flexDirection: 'row', gap: space.md },
  darkSquare: { width: 52, height: 52, backgroundColor: color.charcoal, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  lightSquare: { width: 52, height: 52, backgroundColor: color.surface, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1.6, borderColor: color.ink },
  pressed: { opacity: 0.84 },

  metricsColCompact: { minWidth: 0, width: '100%', borderLeftWidth: 0, flexWrap: 'wrap' },
  nutrientRowMobile: { flexWrap: 'wrap', gap: 8 },
  detailsBtnMobile: { width: '100%', minHeight: 52 },

  heroSection: { flexDirection: 'row', gap: 18, alignItems: 'flex-start' },
  heroSectionStack: { flexDirection: 'column' },
  heroLeft: { width: '100%', maxWidth: 300 },
  doneTitle: { ...type.title, fontSize: 42, lineHeight: 48, fontFamily: handFont },
  doneSubtitle: { ...type.h2, fontSize: 23, fontFamily: handFont, marginTop: 4, marginBottom: 10 },
  heroRight: { flex: 1, alignItems: 'flex-end' },

  infoRow: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between', gap: 18, alignItems: 'flex-start' },
  infoRowStack: { flexDirection: 'column' },
  recipeCol: { flex: 1 },
  recipeTitle: { ...type.title, fontSize: 28, lineHeight: 34, fontFamily: handFont },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  stars: { fontSize: 30, color: color.ink, letterSpacing: 2 },
  starCount: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  recipeDesc: { ...type.bodyBig, fontFamily: handFont, fontSize: 17, lineHeight: 25, marginTop: 4 },
  metricsCol: { minWidth: 0, flex: 1, flexDirection: 'row', borderLeftWidth: 1, borderColor: color.divider },
  metricItem: { flexGrow: 1, flexBasis: 100, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, borderRightWidth: 1, borderColor: color.divider },
  metricIcon: { minHeight: 34, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  metricTop: { ...type.h2, fontFamily: handFont, fontSize: 18, textAlign: 'center' },
  metricBottom: { ...type.body, fontFamily: handFont, fontSize: 16, textAlign: 'center', marginTop: 2 },
  clockCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  clockGlyph: { fontSize: 16, marginTop: -1 },
  barsWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 28 },
  bar: { width: 5, backgroundColor: color.ink, borderRadius: 3 },

  nutritionCard: { marginTop: 18, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', gap: 16, alignItems: 'stretch' },
  nutritionCardStack: { flexDirection: 'column' },
  nutritionMain: { flex: 1 },
  sectionTitle: { ...type.title, fontSize: 23, fontFamily: handFont },
  nutrientRow: { marginTop: 14, flexDirection: 'row', alignItems: 'stretch' },
  nutrientItem: { flexGrow: 1, flexBasis: 100, alignItems: 'center', justifyContent: 'center' },
  nutrientValue: { ...type.title, fontSize: 21, fontFamily: handFont },
  nutrientLabel: { ...type.body, fontSize: 16, fontFamily: handFont, marginTop: 4, textAlign: 'center' },
  divider: { width: 1, backgroundColor: color.divider },
  detailsBtn: { width: 160, borderWidth: 1.6, borderColor: color.ink, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 14, paddingHorizontal: 16 },
  detailsBtnText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },

  ingredientsCard: { marginTop: 18, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18 },
  ingredientsRow: { marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  ingredientItem: { width: 78, alignItems: 'center', position: 'relative' },
  ingredientCheck: { position: 'absolute', right: 18, top: 44, width: 22, height: 22, borderRadius: 11, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  ingredientCheckText: { color: color.onCharcoal, fontWeight: '800' },
  ingredientLabel: { ...type.body, fontFamily: handFont, fontSize: 16, textAlign: 'center', marginTop: 6 },

  nextSection: { marginTop: 18 },
  actionGrid: { marginTop: 14, flexDirection: 'row', gap: 16 },
  actionGridStack: { flexDirection: 'column' },
  actionCard: { flex: 1, minHeight: 130, borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionIconWrap: { width: 54, alignItems: 'center' },
  actionTextWrap: { flex: 1 },
  actionTitle: { ...type.h2, fontSize: 20, fontFamily: handFont, lineHeight: 26 },
  actionLine: { ...type.body, fontSize: 16, fontFamily: handFont, lineHeight: 22, marginTop: 3 },
  saveIconWrap: { position: 'relative', width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  saveTick: { position: 'absolute', right: -5, bottom: -8, width: 20, height: 20, borderRadius: 10, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  saveTickText: { color: color.onCharcoal, fontSize: 12, fontWeight: '800' },

  feedbackCard: { marginTop: 18, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 18 },
  feedbackCardStack: { flexDirection: 'column', alignItems: 'stretch' },
  feedbackIntro: { flexDirection: 'row', alignItems: 'center', gap: 14, minWidth: 280 },
  feedbackTextWrap: { flex: 1 },
  feedbackTitle: { ...type.title, fontSize: 23, fontFamily: handFont },
  feedbackBody: { ...type.body, fontSize: 16, fontFamily: handFont, lineHeight: 22, marginTop: 4 },
  feedbackOptions: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  noteRow: { width: '100%', flexDirection: 'row', gap: 10, alignItems: 'stretch', flexWrap: 'wrap' },
  noteInput: { flex: 1, minWidth: 220, minHeight: 54, borderWidth: 1.4, borderColor: color.divider, borderRadius: 14, backgroundColor: color.paper, paddingHorizontal: 13, paddingVertical: 10, color: color.ink, fontSize: 15, lineHeight: 20, fontFamily: handFont, textAlignVertical: 'top' },
  noteSaveButton: { minHeight: 54, borderRadius: 14, backgroundColor: color.charcoal, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center' },
  noteSaveText: { color: color.onCharcoal, fontSize: 14, fontWeight: '700', fontFamily: handFont },
  moodButton: { width: 82, alignItems: 'center', paddingVertical: 6, borderRadius: 16, borderWidth: 1.5, borderColor: 'transparent' },
  moodButtonActive: { borderColor: color.ink, backgroundColor: color.paper },
  moodLabel: { ...type.body, fontFamily: handFont, fontSize: 16, marginTop: 4, textAlign: 'center' },

});
