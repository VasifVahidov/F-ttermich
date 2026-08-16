import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState as NativeAppState, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import {
  completeCookingSession,
  createCookingSession,
  pauseCookingTimer,
  reconcileCookingSession,
  setCookingStep,
  setCookingTimerValue,
  startCookingTimer,
} from '@/domain/cooking/session';
import { color, radius, space, type } from '@/design/tokens';
import { ArrowBack, Check, Chevron } from '@/illustrations/icons';
import { MoreIcon } from '@/illustrations/HomeArt';
import { BookmarkIcon, IngredientDoodle, MoreTileIcon, PotPanIcon } from '@/illustrations/ResultsArt';
import { CookHeroScene, CircleCountdown, CuteFridge, MusicPotato, ProgressPills, SignPotato, TipBubble } from '@/illustrations/CookModeArt';
import type { CookingSession } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function CookMode() {
  useKeepAwake();
  const { width } = useWindowDimensions();
  const wide = width >= 860;
  const mobile = width < 600;
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    ready, lang, recipes, settings, pantry, ingredientById,
    cookingSessions, upsertCookingSession, removeCookingSession,
    recordCooked, toggleSaved,
  } = useAppState();
  const recipe = recipes.find((r) => r.id === id);
  const [session, setSession] = useState<CookingSession | null>(null);
  const [i, setI] = useState(0);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initializedRecipeRef = useRef<string | null>(null);
  const lastPersistedSecondRef = useRef<number | null>(null);
  const liveRef = useRef<{ session: CookingSession | null; stepIndex: number; seconds: number | null; running: boolean }>({
    session: null, stepIndex: 0, seconds: null, running: false,
  });

  const step = recipe?.steps[i];
  const stepDuration = step?.durationSec ?? 0;

  const updateLiveRef = useCallback((nextSession: CookingSession | null, stepIndex: number, remaining: number | null, isRunning: boolean) => {
    liveRef.current = { session: nextSession, stepIndex, seconds: remaining, running: isRunning };
  }, []);

  const storeSession = useCallback((next: CookingSession) => {
    setSession(next);
    updateLiveRef(next, next.currentStepIndex, next.remainingSec, next.timerRunning);
    void upsertCookingSession(next);
  }, [updateLiveRef, upsertCookingSession]);

  useEffect(() => {
    if (!ready || !recipe || initializedRecipeRef.current === recipe.id) return;
    const stored = cookingSessions.find((item) => item.recipeId === recipe.id);
    const next = reconcileCookingSession(stored ?? createCookingSession(recipe), recipe);
    initializedRecipeRef.current = recipe.id;
    setSession(next);
    setI(next.currentStepIndex);
    setSeconds(next.remainingSec);
    setRunning(next.timerRunning);
    updateLiveRef(next, next.currentStepIndex, next.remainingSec, next.timerRunning);
    void upsertCookingSession(next);
  }, [ready, recipe, cookingSessions, updateLiveRef, upsertCookingSession]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      const live = liveRef.current;
      if (!live.session) return;
      const next = setCookingTimerValue(
        { ...live.session, currentStepIndex: live.stepIndex },
        live.seconds,
        live.running,
      );
      void upsertCookingSession(next);
    };
  }, [upsertCookingSession]);

  useEffect(() => {
    const subscription = NativeAppState.addEventListener('change', (state) => {
      const live = liveRef.current;
      if (!live.session || !recipe) return;
      if (state === 'active') {
        const reconciled = reconcileCookingSession(
          { ...live.session, currentStepIndex: live.stepIndex, remainingSec: live.seconds, timerRunning: live.running },
          recipe,
        );
        if (!reconciled.timerRunning && timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setSession(reconciled);
        setI(reconciled.currentStepIndex);
        setSeconds(reconciled.remainingSec);
        setRunning(reconciled.timerRunning);
        updateLiveRef(reconciled, reconciled.currentStepIndex, reconciled.remainingSec, reconciled.timerRunning);
        void upsertCookingSession(reconciled);
        return;
      }
      const next = setCookingTimerValue(
        { ...live.session, currentStepIndex: live.stepIndex },
        live.seconds,
        live.running,
      );
      setSession(next);
      updateLiveRef(next, live.stepIndex, live.seconds, live.running);
      void upsertCookingSession(next);
    });
    return () => subscription.remove();
  }, [recipe, updateLiveRef, upsertCookingSession]);

  useEffect(() => {
    if (!running || seconds == null || seconds % 5 !== 0 || lastPersistedSecondRef.current === seconds) return;
    const active = liveRef.current.session;
    if (!active) return;
    lastPersistedSecondRef.current = seconds;
    const next = setCookingTimerValue({ ...active, currentStepIndex: i }, seconds, true);
    setSession(next);
    updateLiveRef(next, i, seconds, true);
    void upsertCookingSession(next);
  }, [seconds, running, i, updateLiveRef, upsertCookingSession]);

  useEffect(() => {
    if (!running || timerRef.current || stepDuration <= 0) return;
    timerRef.current = setInterval(() => {
      setSeconds((value) => {
        const current = value ?? stepDuration;
        if (current <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          setRunning(false);
          const active = liveRef.current.session;
          if (active) {
            const stopped = setCookingTimerValue({ ...active, currentStepIndex: liveRef.current.stepIndex }, 0, false);
            setSession(stopped);
            updateLiveRef(stopped, liveRef.current.stepIndex, 0, false);
            void upsertCookingSession(stopped);
          }
          return 0;
        }
        const nextValue = current - 1;
        updateLiveRef(liveRef.current.session, liveRef.current.stepIndex, nextValue, true);
        return nextValue;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [running, stepDuration, updateLiveRef, upsertCookingSession]);

  const startOrResume = () => {
    if (!session || !stepDuration || seconds == null || seconds <= 0) return;
    const next = startCookingTimer({ ...session, currentStepIndex: i, remainingSec: seconds });
    setSession(next);
    setRunning(true);
    updateLiveRef(next, i, seconds, true);
    void upsertCookingSession(next);
  };

  const pauseTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    if (!session || !recipe) return;
    const next = setCookingTimerValue(
      pauseCookingTimer({ ...session, currentStepIndex: i, remainingSec: seconds }, recipe),
      seconds,
      false,
    );
    setSession(next);
    updateLiveRef(next, i, seconds, false);
    void upsertCookingSession(next);
  };

  const next = async () => {
    if (!recipe || !session) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    if (i < recipe.steps.length - 1) {
      const nextSession = setCookingStep(
        setCookingTimerValue({ ...session, currentStepIndex: i }, seconds, false),
        recipe,
        i + 1,
      );
      setI(nextSession.currentStepIndex);
      setSeconds(nextSession.remainingSec);
      setRunning(false);
      storeSession(nextSession);
      return;
    }
    const finishedAt = new Date().toISOString();
    const completedSession = pauseCookingTimer(
      setCookingTimerValue({ ...session, currentStepIndex: i }, seconds, false),
      recipe,
      finishedAt,
    );
    const entry = completeCookingSession(completedSession, recipe, finishedAt);
    await recordCooked(entry);
    setSession(null);
    updateLiveRef(null, i, null, false);
    await removeCookingSession(session.id);
    router.replace({ pathname: '/finished/[id]', params: { id: recipe.id, historyId: entry.id } });
  };

  const back = () => {
    if (!recipe || !session || i <= 0) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    const previous = setCookingStep(
      setCookingTimerValue({ ...session, currentStepIndex: i }, seconds, false),
      recipe,
      i - 1,
    );
    setI(previous.currentStepIndex);
    setSeconds(previous.remainingSec);
    setRunning(false);
    storeSession(previous);
  };

  const availableSet = new Set(pantry.map((b) => b.ingredientId));
  const requiredIngredients = recipe?.ingredients.filter((ri) => ri.required) ?? [];
  const visibleIngredients = requiredIngredients.slice(0, 6);
  const remainingTotal = recipe
    ? recipe.steps.reduce((acc, current, idx) => {
        if (idx < i) return acc;
        if (idx === i) return acc + (seconds ?? current.durationSec ?? 0);
        return acc + (current.durationSec ?? 0);
      }, 0)
    : 0;
  const currentStepRemaining = seconds ?? stepDuration;
  const currentProgress = stepDuration > 0 ? Math.max(0, Math.min(1, 1 - (currentStepRemaining / stepDuration))) : 1;

  if (!recipe || !step || !session) {
    return (
      <AppBackground>
        <Text style={type.h2}>{ready ? '—' : 'Lade Kochmodus …'}</Text>
      </AppBackground>
    );
  }

  return (
    <AppBackground>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace(`/recipe/${recipe.id}`))}
          accessibilityRole="button"
          style={({ pressed }) => [styles.darkSquare, pressed && styles.pressed]}
        >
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

      <View style={[styles.heroRow, !wide && styles.heroRowStack]}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>Kochen läuft!</Text>
          <Text style={styles.heroRecipe}>{recipe.title[lang]}</Text>
          <Text style={styles.heroStepCount}>Schritt {i + 1} von {recipe.steps.length}</Text>
          <ProgressPills current={i + 1} total={recipe.steps.length} width={wide ? 360 : Math.max(220, Math.min(320, width - 48))} />
          {!mobile ? <View style={styles.tipWrap}><TipBubble /></View> : null}
        </View>
        <View style={styles.heroArtWrap}>
          <CookHeroScene width={mobile ? 235 : wide ? 390 : Math.max(260, Math.min(340, width - 32))} />
        </View>
      </View>

      <View style={[styles.timerCard, !wide && styles.timerCardStack]}>
        <View style={styles.timeCol}>
          <Text style={styles.smallLabel}>Gesamtzeit</Text>
          <Text style={styles.bigTimer}>{formatTime(remainingTotal)}</Text>
          <Text style={styles.smallSub}>verbleibend</Text>
          {stepDuration > 0 ? (
            <Pressable style={({ pressed }) => [styles.pauseBtn, pressed && styles.pressed]} onPress={running ? pauseTimer : startOrResume}>
              <Text style={styles.pauseIcon}>{running ? '❚❚' : '▶'}</Text>
              <Text style={styles.pauseText}>{running ? 'Pause' : 'Start'}</Text>
            </Pressable>
          ) : null}
        </View>

        {!wide ? null : <View style={styles.timerDivider} />}

        <View style={styles.currentStepCol}>
          <Text style={styles.smallLabel}>Aktueller Schritt</Text>
          <Text style={styles.currentStepTitle}>{step.title[lang]}</Text>
          <Text style={styles.currentStepText} numberOfLines={3}>{step.text[lang]}</Text>
        </View>

        <View style={styles.circleWrap}>
          <CircleCountdown
            size={mobile ? 112 : wide ? 148 : 132}
            progress={currentProgress}
            main={formatTime(currentStepRemaining)}
            sub="in diesem Schritt"
          />
        </View>
      </View>

      <View style={styles.ingredientsCard}>
        <Text style={styles.sectionTitle}>Verwendete Zutaten</Text>
        <View style={styles.ingredientsRow}>
          {visibleIngredients.map((ri) => {
            const ing = ingredientById.get(ri.ingredientId);
            const label = ing?.names[lang]?.one ?? ri.ingredientId;
            const kind = ingredientKind(ri.ingredientId);
            const ok = availableSet.has(ri.ingredientId);
            return (
              <View key={ri.ingredientId} style={styles.ingredientItem}>
                <IngredientDoodle kind={kind} size={mobile ? 46 : 58} />
                {ok ? <View style={styles.ingredientCheck}><Check size={14} stroke={color.onCharcoal} /></View> : <View style={styles.ingredientMissing}><Text style={styles.ingredientMissingText}>!</Text></View>}
                <Text style={styles.ingredientLabel}>{label}</Text>
              </View>
            );
          })}
          <View style={styles.ingredientItem}>
            <MoreTileIcon size={mobile ? 46 : 58} />
            <Text style={styles.ingredientLabel}>{'Fehlt dir\netwas?'}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.stepsCard, !wide && styles.stepsCardStack]}>
        <View style={styles.stepsMainCol}>
          <View style={styles.stepsHeaderRow}>
            <Text style={styles.sectionTitle}>Schritte</Text>
            <View style={styles.scalePill}>
              <Text style={styles.scalePillText}>Herdskala: {settings.stoveScale}</Text>
              <Chevron size={14} stroke={color.ink} />
            </View>
          </View>

          <View style={styles.stepsList}>
            {recipe.steps.map((st, idx) => {
              const isCurrent = idx === i;
              const isDone = idx < i;
              return (
                <View key={st.id} style={[styles.stepRow, isCurrent && styles.stepRowCurrent]}>
                  <View style={[styles.stepNum, isCurrent && styles.stepNumCurrent, isDone && styles.stepNumDone]}>
                    <Text style={[styles.stepNumText, (isCurrent || isDone) && styles.stepNumTextActive]}>{idx + 1}</Text>
                  </View>
                  <Text style={[styles.stepLabel, isCurrent && styles.stepLabelCurrent]} numberOfLines={1}>{st.title[lang]}</Text>
                  {isDone ? (
                    <Check size={18} stroke={color.ink} />
                  ) : isCurrent ? (
                    <>
                      <Text style={styles.stepMeta}>{currentStepRemaining > 0 ? `noch ${formatTime(currentStepRemaining)}` : 'jetzt'}</Text>
                      <PotPanIcon kind="pan" size={18} />
                    </>
                  ) : idx === i + 1 ? (
                    <Text style={styles.stepMeta}>als Nächstes</Text>
                  ) : (
                    <Text style={styles.stepMeta}>danach</Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>
        <View style={styles.stepsArtCol}>
          <SignPotato width={mobile ? 130 : wide ? 210 : 180} />
        </View>
      </View>

      <View style={[styles.extraCard, !wide && styles.extraCardStack, mobile && styles.extraCardMobile]}>
        <View style={styles.extraCol}>
          {!mobile ? <MusicPotato width={100} /> : null}
          <View style={styles.extraTextWrap}>
            <Text style={styles.extraTitle}>Keine Lust zu warten?</Text>
            <Text style={styles.extraBody}>Hier ein passender Soundtrack für deine Küche.</Text>
            <View style={styles.awakeStatus}>
              <Text style={styles.awakeStatusText}>✓ Bildschirm bleibt wach</Text>
            </View>
          </View>
        </View>
        {!wide ? null : <View style={styles.extraDivider} />}
        <View style={styles.extraCol}>
          {!mobile ? <CuteFridge width={90} /> : null}
          <View style={styles.extraTextWrap}>
            <Text style={styles.extraTitle}>Schau in den Kühlschrank!</Text>
            <Text style={styles.extraBody}>Vielleicht passt noch etwas rein.</Text>
            <Pressable style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]} onPress={() => router.push('/pantry')}>
              <Text style={styles.outlineBtnText}>Vorrat prüfen</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <AppBottomNav active="home" />

      <View style={[styles.stepFooterCard, mobile && styles.stepFooterCardMobile]}>
        <Pressable style={({ pressed }) => [styles.footerOutlineBtn, pressed && styles.pressed]} onPress={back}>
          <ArrowBack size={18} stroke={color.ink} />
          <Text style={styles.footerBtnText}>Zurück</Text>
        </Pressable>
        <View style={styles.footerMiddle}>
          <Text style={styles.footerMiddleText}>Schritt {i + 1} von {recipe.steps.length}</Text>
          <View style={styles.footerProgressTrack}>
            <View style={[styles.footerProgressFill, { width: `${((i + 1) / recipe.steps.length) * 100}%` }]} />
          </View>
        </View>
        <Pressable style={({ pressed }) => [styles.footerOutlineBtn, pressed && styles.pressed]} onPress={() => void next()}>
          <Text style={styles.footerBtnText}>{i === recipe.steps.length - 1 ? 'Fertig' : 'Weiter'}</Text>
          <Chevron size={18} stroke={color.ink} />
        </Pressable>
      </View>

    </AppBackground>
  );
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

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },

  bottomNavMobile: { paddingHorizontal: 2 },
  stepFooterCardMobile: { flexWrap: 'wrap', justifyContent: 'center' },
  extraCardMobile: { padding: 12 },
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
  darkPressed: { opacity: 0.9 },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 },
  heroRowStack: { flexDirection: 'column' },
  heroCopy: { flex: 1, minWidth: 0, width: '100%' },
  heroTitle: { ...type.title, fontSize: 32, lineHeight: 38, fontFamily: handFont },
  heroRecipe: { ...type.h2, fontSize: 21, marginTop: 2, fontFamily: handFont },
  heroStepCount: { ...type.bodyBig, marginTop: 18, marginBottom: 10, fontFamily: handFont },
  tipWrap: { marginTop: 14 },
  heroArtWrap: { alignItems: 'flex-end' },

  timerCard: {
    marginTop: 18,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 18,
    flexDirection: 'row',
    gap: 18,
    alignItems: 'center',
  },
  timerCardStack: { flexDirection: 'column', alignItems: 'stretch' },
  timeCol: { flexBasis: 160, minWidth: 0, alignItems: 'flex-start' },
  smallLabel: { ...type.h2, fontFamily: handFont, fontSize: 18 },
  bigTimer: { fontSize: 42, lineHeight: 48, fontWeight: '800', color: color.ink, fontFamily: handFont, marginTop: 8 },
  smallSub: { ...type.bodyBig, fontFamily: handFont, fontSize: 16, marginTop: 2 },
  pauseBtn: {
    marginTop: 16,
    minHeight: 48,
    paddingHorizontal: 18,
    borderWidth: 1.6,
    borderColor: color.ink,
    borderRadius: 14,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pauseIcon: { fontSize: 18, color: color.ink },
  pauseText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  timerDivider: { width: 1, alignSelf: 'stretch', borderLeftWidth: 1.5, borderColor: color.divider, borderStyle: 'dashed' },
  currentStepCol: { flex: 1, minWidth: 0 },
  currentStepTitle: { ...type.title, fontSize: 24, marginTop: 10, fontFamily: handFont },
  currentStepText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17, lineHeight: 26, marginTop: 10 },
  circleWrap: { alignItems: 'center', justifyContent: 'center' },

  ingredientsCard: {
    marginTop: 18,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 18,
  },
  sectionTitle: { ...type.title, fontSize: 21, fontFamily: handFont },
  ingredientsRow: { marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' },
  ingredientItem: { width: 76, alignItems: 'center', position: 'relative' },
  ingredientCheck: {
    position: 'absolute',
    right: 18,
    top: 44,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: color.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingredientMissing: { position: 'absolute', right: 18, top: 44, width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  ingredientMissingText: { color: color.ink, fontSize: 13, fontWeight: '800' },
  ingredientLabel: { ...type.body, fontFamily: handFont, fontSize: 16, textAlign: 'center', marginTop: 6 },

  stepsCard: {
    marginTop: 18,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 18,
    flexDirection: 'row',
    gap: 16,
  },
  stepsCardStack: { flexDirection: 'column' },
  stepsMainCol: { flex: 1 },
  stepsArtCol: { width: 190, alignItems: 'center', justifyContent: 'center' },
  stepsHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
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
  stepsList: { marginTop: 14, gap: 0 },
  stepRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: color.divider,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  stepRowCurrent: {
    borderWidth: 1.5,
    borderColor: color.ink,
    borderRadius: 14,
    marginVertical: 4,
    borderBottomWidth: 1.5,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.4,
    borderColor: color.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface,
  },
  stepNumCurrent: { backgroundColor: color.ink },
  stepNumDone: { backgroundColor: color.ink },
  stepNumText: { color: color.ink, fontSize: 16, fontWeight: '700' },
  stepNumTextActive: { color: color.onCharcoal },
  stepLabel: { flex: 1, ...type.bodyBig, fontFamily: handFont, fontSize: 16 },
  stepLabelCurrent: { fontSize: 17, fontWeight: '700' },
  stepMeta: { ...type.body, fontFamily: handFont, fontSize: 15 },

  extraCard: {
    marginTop: 18,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 18,
    flexDirection: 'row',
    gap: 18,
    alignItems: 'stretch',
  },
  extraCardStack: { flexDirection: 'column' },
  extraCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minWidth: 0 },
  extraDivider: { width: 1, alignSelf: 'stretch', borderLeftWidth: 1.5, borderColor: color.divider, borderStyle: 'dashed' },
  extraTextWrap: { flex: 1 },
  extraTitle: { ...type.h2, fontSize: 20, fontFamily: handFont },
  extraBody: { ...type.body, fontSize: 16, lineHeight: 22, marginTop: 6, fontFamily: handFont },
  darkActionBtn: {
    alignSelf: 'flex-start',
    marginTop: 14,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: color.charcoal,
    justifyContent: 'center',
  },
  awakeStatus: { marginTop: 12, alignSelf: 'flex-start', minHeight: 42, borderWidth: 1.5, borderColor: color.ink, borderRadius: 13, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  awakeStatusText: { color: color.ink, fontSize: 15, fontWeight: '700', fontFamily: handFont },
  darkActionText: { color: color.onCharcoal, fontSize: 18, fontFamily: handFont, fontWeight: '700' },
  outlineBtn: {
    alignSelf: 'flex-start',
    marginTop: 14,
    minHeight: 46,
    paddingHorizontal: 18,
    borderWidth: 1.6,
    borderColor: color.ink,
    borderRadius: 14,
    backgroundColor: color.surface,
    justifyContent: 'center',
  },
  outlineBtnText: { color: color.ink, fontSize: 18, fontFamily: handFont, fontWeight: '700' },

  bottomNav: {
    marginTop: 18,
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
});
