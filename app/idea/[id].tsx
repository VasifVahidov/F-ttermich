import { useMemo, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { useOfflineSearch } from '@/search';
import { color } from '@/design/tokens';
import { ArrowBack, Check, Clock } from '@/illustrations/icons';
import { IngredientDoodle, PeopleIcon, PotPanIcon, TinyPotato } from '@/illustrations/ResultsArt';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function FlexibleIdeaScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const { id, q } = useLocalSearchParams<{ id?: string; q?: string }>();
  const {
    lang,
    ingredients,
    recipes,
    cookingTemplates,
    searchConcepts,
    searchModels,
    pantry,
    settings,
    taste,
    history,
  } = useAppState();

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
  const { result } = useOfflineSearch(searchRequest);
  const suggestion = result.templateSuggestions.find((item) => item.templateId === id);

  if (!suggestion) {
    return (
      <AppBackground bottomNav={<AppBottomNav active="home" />}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/results')} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <ArrowBack size={24} stroke={color.onCharcoal} />
          </Pressable>
        </View>
        <View style={styles.missingCard}>
          <TinyPotato size={64} />
          <Text style={styles.missingTitle}>Diese Idee passt gerade nicht mehr.</Text>
          <Text style={styles.missingText}>Der Vorrat oder die installierten Inhalte haben sich geändert. Starte die Suche erneut.</Text>
        </View>
      </AppBackground>
    );
  }

  const totalMin = suggestion.prepMin + suggestion.cookMin;
  const toolKind = suggestion.tools.includes('pan') ? 'pan' : 'pot';

  return (
    <AppBackground bottomNav={<AppBottomNav active="home" />}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace('/results')} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <ArrowBack size={24} stroke={color.onCharcoal} />
        </Pressable>
        <View style={styles.prototypeBadge}>
          <Text style={styles.prototypeBadgeText}>Flexible Grundidee</Text>
        </View>
      </View>

      <View style={[styles.heroCard, phone && styles.heroCardPhone]}>
        <View style={styles.heroArt}>
          <IngredientDoodle kind={ingredientKind(suggestion.ingredientIds[0] ?? 'carrot')} size={phone ? 78 : 108} />
        </View>
        <View style={styles.heroCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>{suggestion.title}</Text>
          <Text style={[styles.description, phone && styles.descriptionPhone]}>{suggestion.description}</Text>
          <View style={styles.metaRow}>
            <Meta icon={<Clock size={18} />} text={`${totalMin} Min.`} />
            <Meta icon={<PotPanIcon kind={toolKind} size={18} />} text={toolKind === 'pan' ? 'Pfanne' : 'Topf'} />
            <Meta icon={<PeopleIcon size={18} />} text="Flexibel" />
          </View>
        </View>
      </View>

      <View style={styles.explanationCard}>
        <Check size={20} />
        <View style={styles.explanationCopy}>
          <Text style={styles.explanationTitle}>Warum diese Idee?</Text>
          <Text style={styles.explanationText}>{suggestion.reason}</Text>
          <Text style={styles.explanationFoot}>Die Schritte stammen aus einer geprüften JSON-Vorlage. Es wird kein Rezept frei erfunden.</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Verwendete Zutaten</Text>
      <View style={styles.ingredientGrid}>
        {suggestion.ingredientIds.map((ingredientId, index) => (
          <View key={ingredientId} style={styles.ingredientCard}>
            <IngredientDoodle kind={ingredientKind(ingredientId)} size={48} />
            <Text numberOfLines={2} style={styles.ingredientLabel}>{suggestion.ingredientLabels[index] ?? ingredientId}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>So gehst du vor</Text>
      <View style={styles.steps}>
        {suggestion.steps.map((step, index) => (
          <View key={step.id} style={styles.stepCard}>
            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>{index + 1}</Text></View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepText}>{step.text}</Text>
              {step.cue ? <Text style={styles.cueText}>Woran du es merkst: {step.cue}</Text> : null}
              {step.warning ? <Text style={styles.warningText}>Achtung: {step.warning}</Text> : null}
            </View>
          </View>
        ))}
      </View>

      {suggestion.safety ? (
        <View style={styles.safetyCard}>
          <Text style={styles.safetyTitle}>Lebensmittelsicherheit</Text>
          <Text style={styles.safetyText}>{suggestion.safety}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={() => router.push({ pathname: '/results', params: { q: q ?? '' } })}
        style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
      >
        <Text style={styles.primaryButtonText}>Zurück zu den Ideen</Text>
      </Pressable>
    </AppBackground>
  );
}

function Meta({ icon, text }: { icon: ReactNode; text: string }) {
  return <View style={styles.metaItem}>{icon}<Text style={styles.metaText}>{text}</Text></View>;
}

function ingredientKind(id: string) {
  if (id.includes('noodle') || id.includes('pasta') || id.includes('spaghetti')) return 'noodles';
  if (id.includes('rice') || id.includes('bulgur')) return 'rice';
  if (id.includes('onion')) return 'onion';
  if (id.includes('carrot')) return 'carrot';
  if (id.includes('garlic')) return 'garlic';
  if (id.includes('egg')) return 'egg';
  if (id.includes('oil')) return 'oil';
  if (id.includes('salt')) return 'salt';
  return id;
}

const styles = StyleSheet.create({
  topBar: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backButton: { width: 50, height: 50, borderRadius: 15, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  prototypeBadge: { borderWidth: 1.3, borderColor: color.ink, borderRadius: 999, backgroundColor: color.surface, paddingHorizontal: 13, paddingVertical: 8 },
  prototypeBadgeText: { color: color.ink, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  heroCard: { marginTop: 10, borderWidth: 1.6, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 18 },
  heroCardPhone: { alignItems: 'flex-start', padding: 14, gap: 12 },
  heroArt: { width: 122, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1, minWidth: 0 },
  title: { color: color.ink, fontSize: 32, lineHeight: 38, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 23, lineHeight: 28 },
  description: { color: color.ink, fontSize: 16, lineHeight: 22, fontFamily: handFont, marginTop: 6 },
  descriptionPhone: { fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { color: color.ink, fontSize: 13, fontFamily: handFont },
  explanationCard: { marginTop: 14, borderWidth: 1.2, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 16, backgroundColor: color.paper, padding: 13, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  explanationCopy: { flex: 1, minWidth: 0 },
  explanationTitle: { color: color.ink, fontSize: 16, fontWeight: '700', fontFamily: handFont },
  explanationText: { color: color.ink, fontSize: 13, lineHeight: 18, fontFamily: handFont, marginTop: 3 },
  explanationFoot: { color: color.muted, fontSize: 11.5, lineHeight: 16, fontFamily: handFont, marginTop: 5 },
  sectionTitle: { color: color.ink, fontSize: 22, lineHeight: 27, fontWeight: '700', fontFamily: handFont, marginTop: 20, marginBottom: 9 },
  ingredientGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  ingredientCard: { width: '31%', minWidth: 95, minHeight: 92, borderWidth: 1.3, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, padding: 9, alignItems: 'center', justifyContent: 'center', gap: 4 },
  ingredientLabel: { color: color.ink, fontSize: 12, lineHeight: 15, textAlign: 'center', fontFamily: handFont },
  steps: { gap: 10 },
  stepCard: { borderWidth: 1.4, borderColor: color.ink, borderRadius: 17, backgroundColor: color.surface, padding: 13, flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  stepNumber: { width: 34, height: 34, borderRadius: 11, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepNumberText: { color: color.onCharcoal, fontSize: 16, fontWeight: '700' },
  stepCopy: { flex: 1, minWidth: 0 },
  stepTitle: { color: color.ink, fontSize: 17, lineHeight: 21, fontWeight: '700', fontFamily: handFont },
  stepText: { color: color.ink, fontSize: 14, lineHeight: 20, fontFamily: handFont, marginTop: 4 },
  cueText: { color: color.ink, fontSize: 12.5, lineHeight: 17, fontFamily: handFont, marginTop: 7 },
  warningText: { color: color.dangerInk, fontSize: 12.5, lineHeight: 17, fontWeight: '700', fontFamily: handFont, marginTop: 6 },
  safetyCard: { marginTop: 14, borderWidth: 1.3, borderColor: color.dangerInk, borderRadius: 15, backgroundColor: color.dangerBg, padding: 13 },
  safetyTitle: { color: color.dangerInk, fontSize: 15, fontWeight: '700', fontFamily: handFont },
  safetyText: { color: color.dangerInk, fontSize: 13, lineHeight: 18, fontFamily: handFont, marginTop: 4 },
  primaryButton: { minHeight: 56, marginTop: 16, borderRadius: 16, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  primaryButtonText: { color: color.onCharcoal, fontSize: 17, fontWeight: '700', fontFamily: handFont },
  primaryPressed: { opacity: 0.88 },
  missingCard: { marginTop: 30, borderWidth: 1.4, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 18, alignItems: 'center' },
  missingTitle: { color: color.ink, fontSize: 20, fontWeight: '700', fontFamily: handFont, textAlign: 'center', marginTop: 8 },
  missingText: { color: color.ink, fontSize: 14, lineHeight: 20, fontFamily: handFont, textAlign: 'center', marginTop: 5 },
  pressed: { opacity: 0.78 },
});
