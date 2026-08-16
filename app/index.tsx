import { useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { Wordmark } from '@/illustrations/Wordmark';
import {
  CameraIcon,
  GearIcon,
  KitchenHero,
  ScanIcon,
  WorriedCarrotCard,
} from '@/illustrations/HomeArt';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { expiryInfo } from '@/domain/expiry/expiry';
import { color, space, touch, type } from '@/design/tokens';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function HomeScreen() {
  const inputRef = useRef<TextInput>(null);
  const { lang, ready, pantry, ingredientById, recipes, cookingSessions, removeCookingSession } = useAppState();
  const [text, setText] = useState('');
  const s = stringsFor(lang);

  const today = new Date().toISOString().slice(0, 10);
  const useFirst = ready
    ? pantry
        .map((batch) => ({
          batch,
          info: expiryInfo(batch, batch.customIngredient ?? ingredientById.get(batch.ingredientId), today),
        }))
        .filter((entry) => entry.info.urgency > 0.5 && entry.info.status !== 'pastUseBy')
        .sort((a, b) => b.info.urgency - a.info.urgency)
    : [];

  const priority = useFirst[0];
  const activeCookingSession = cookingSessions.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const activeCookingRecipe = activeCookingSession ? recipes.find((recipe) => recipe.id === activeCookingSession.recipeId) : undefined;
  const priorityIngredient = priority
    ? ingredientById.get(priority.batch.ingredientId)
    : undefined;
  const priorityLabel = priorityIngredient?.names[lang]?.one ?? priorityIngredient?.id;

  const findIdeas = (query = text) => {
    if (!query.trim()) {
      inputRef.current?.focus();
      return;
    }
    router.push({ pathname: '/results', params: { q: query.trim() } });
  };

  const heroLines = lang === 'de'
    ? { line1: 'Was hast', line2: 'du zuhause?' }
    : { line1: 'What do you', line2: 'have at home?' };

  return (
    <AppBackground preserveLayout bottomNav={<AppBottomNav active="home" />}>
      <View style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.headerSide} />
          <Wordmark size={45} />
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel={s.navSettings}
            style={({ pressed }) => [styles.roundButton, pressed && styles.pressed]}
          >
            <GearIcon size={27} />
          </Pressable>
        </View>

        <Text style={styles.tagline}>{s.homeTagline}</Text>

        <View style={styles.heroWrap}>
          <KitchenHero line1={heroLines.line1} line2={heroLines.line2} />
        </View>

        <View style={styles.searchBox}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            ref={inputRef}
            value={text}
            onChangeText={setText}
            placeholder={s.homePlaceholder}
            placeholderTextColor={color.muted}
            style={styles.searchInput}
            accessibilityLabel={s.homeQuestion}
            returnKeyType="search"
            onSubmitEditing={() => findIdeas()}
          />
        </View>

        <View style={styles.actionGrid}>
          <ActionCard
            icon={<ScanIcon size={50} />}
            title={s.actionScan}
            subtitle={s.actionScanHint}
            onPress={() => router.push('/pantry/scan')}
          />
          <ActionCard
            icon={<CameraIcon size={50} />}
            title={s.actionPhoto}
            subtitle={s.actionPhotoHint}
            onPress={() => router.push('/pantry/photo-scan')}
          />
        </View>

        {activeCookingSession && activeCookingRecipe ? (
          <View style={styles.resumeCard}>
            <View style={styles.resumeBadge}><Text style={styles.resumeBadgeText}>▶</Text></View>
            <View style={styles.resumeCopy}>
              <Text style={styles.resumeEyebrow}>{lang === 'de' ? 'Kochen läuft noch' : 'Cooking in progress'}</Text>
              <Text style={styles.resumeTitle} numberOfLines={2}>{activeCookingRecipe.title[lang]}</Text>
              <Text style={styles.resumeMeta}>{lang === 'de' ? 'Schritt' : 'Step'} {activeCookingSession.currentStepIndex + 1} {lang === 'de' ? 'von' : 'of'} {activeCookingRecipe.steps.length}</Text>
            </View>
            <View style={styles.resumeActions}>
              <Pressable
                onPress={() => router.push({ pathname: '/cook/[id]', params: { id: activeCookingRecipe.id } })}
                style={({ pressed }) => [styles.resumeButton, pressed && styles.darkButtonPressed]}
              >
                <Text style={styles.resumeButtonText}>{lang === 'de' ? 'Weiterkochen' : 'Continue'}</Text>
              </Pressable>
              <Pressable
                onPress={() => Alert.alert(
                  lang === 'de' ? 'Kochvorgang beenden?' : 'End cooking?',
                  lang === 'de' ? 'Der gespeicherte Schritt und Timer werden entfernt.' : 'The saved step and timer will be removed.',
                  [
                    { text: lang === 'de' ? 'Abbrechen' : 'Cancel', style: 'cancel' },
                    { text: lang === 'de' ? 'Beenden' : 'End', style: 'destructive', onPress: () => void removeCookingSession(activeCookingSession.id) },
                  ],
                )}
                style={({ pressed }) => [styles.resumeDiscard, pressed && styles.pressed]}
              >
                <Text style={styles.resumeDiscardText}>{lang === 'de' ? 'Beenden' : 'End'}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {priority && priorityLabel ? (
          <View style={styles.priorityCard}>
            <View style={styles.priorityCopy}>
              <Text style={styles.priorityTitle}>{s.goingBadSoon(priorityLabel)}</Text>
              <Text style={styles.prioritySubtitle}>{s.useTodayFirst}</Text>
              <Pressable
                onPress={() => findIdeas(priorityLabel)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.darkButton, pressed && styles.darkButtonPressed]}
              >
                <Text style={styles.darkButtonText}>{s.showIdeas}</Text>
              </Pressable>
            </View>
            <WorriedCarrotCard days={priority.info.daysLeft} />
          </View>
        ) : (
          <View style={styles.priorityCard}>
            <View style={styles.priorityCopy}>
              <Text style={styles.priorityTitle}>{s.emptyHomeTitle}</Text>
              <Text style={styles.prioritySubtitle}>{s.emptyHomeBody}</Text>
              <Pressable
                onPress={() => router.push('/pantry')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.darkButton, pressed && styles.darkButtonPressed]}
              >
                <Text style={styles.darkButtonText}>{s.openPantry}</Text>
              </Pressable>
            </View>
            <WorriedCarrotCard days={null} />
          </View>
        )}
      </View>
    </AppBackground>
  );
}

function ActionCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
    >
      <View style={styles.actionIcon}>{icon}</View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  headerRow: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSide: { width: 48, height: 48 },
  roundButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: color.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface,
  },
  tagline: {
    ...type.body,
    marginTop: space.xs,
    textAlign: 'center',
    fontFamily: handFont,
    fontSize: 17,
    letterSpacing: 0.15,
  },
  heroWrap: {
    marginTop: space.sm,
    marginHorizontal: -4,
  },
  searchBox: {
    minHeight: 68,
    borderWidth: 2.2,
    borderColor: color.ink,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.surface,
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    minHeight: 64,
    paddingHorizontal: space.lg,
    ...type.bodyBig,
    fontFamily: handFont,
    color: color.ink,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: space.lg,
  },
  actionCard: {
    flex: 1,
    minHeight: 170,
    borderWidth: 2.2,
    borderColor: color.ink,
    borderRadius: 18,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 14,
  },
  actionIcon: {
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  actionTitle: {
    color: color.ink,
    fontSize: 23,
    lineHeight: 27,
    fontWeight: '700',
    fontFamily: handFont,
    textAlign: 'center',
  },
  actionSubtitle: {
    color: color.ink,
    fontSize: 13,
    lineHeight: 17,
    fontFamily: handFont,
    textAlign: 'center',
    marginTop: 4,
  },
  resumeCard: {
    marginTop: space.lg,
    borderWidth: 2.2,
    borderColor: color.ink,
    borderRadius: 18,
    backgroundColor: color.surface,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resumeBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: color.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeBadgeText: { color: color.onCharcoal, fontSize: 17, marginLeft: 2 },
  resumeCopy: { flex: 1, minWidth: 0 },
  resumeEyebrow: { color: color.muted, fontSize: 12, fontWeight: '700', fontFamily: handFont },
  resumeTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont, marginTop: 2 },
  resumeMeta: { color: color.ink, fontSize: 13, lineHeight: 18, fontFamily: handFont, marginTop: 2 },
  resumeActions: { alignItems: 'stretch', gap: 5 },
  resumeButton: { minHeight: 42, borderRadius: 10, backgroundColor: color.charcoal, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  resumeButtonText: { color: color.onCharcoal, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  resumeDiscard: { minHeight: 30, alignItems: 'center', justifyContent: 'center' },
  resumeDiscardText: { color: color.muted, fontSize: 12, fontFamily: handFont },

  priorityCard: {
    minHeight: 178,
    marginTop: space.lg,
    paddingLeft: 20,
    paddingRight: 10,
    paddingVertical: 17,
    borderWidth: 2.2,
    borderColor: color.ink,
    borderRadius: 19,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityCopy: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  priorityTitle: {
    color: color.ink,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '700',
    fontFamily: handFont,
  },
  prioritySubtitle: {
    color: color.ink,
    fontSize: 15,
    lineHeight: 21,
    fontFamily: handFont,
    marginTop: 6,
    marginBottom: 14,
  },
  darkButton: {
    alignSelf: 'flex-start',
    minHeight: touch.min,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: color.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkButtonPressed: { opacity: 0.78 },
  darkButtonText: {
    color: color.onCharcoal,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: handFont,
  },
  pressed: { opacity: 0.72 },
});
