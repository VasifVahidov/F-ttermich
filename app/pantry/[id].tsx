import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Circle, G, Line, Path, Polyline, Rect } from 'react-native-svg';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Chevron, Clock, Trash } from '@/illustrations/icons';
import { BasketIcon, ChefHatIcon, DownloadIcon, HomeIcon, LeafIcon, MoreIcon } from '@/illustrations/HomeArt';
import { BookmarkIcon, PeopleIcon } from '@/illustrations/ResultsArt';
import { IngredientIllustration } from '@/illustrations/ingredients';
import type { Ingredient, IngredientKnowledge, IngredientStorageTipIcon, PantryBatch, Recipe, StorageLocation } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function PantryIngredientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const wide = width >= 980;
  const mobile = width < 600;
  const { lang, pantry, ingredientById, ingredientKnowledgeById, recipes, toggleSaved, removeBatch } = useAppState();

  const batch = pantry.find((b) => b.id === id);
  const ingredient = batch ? batch.customIngredient ?? ingredientById.get(batch.ingredientId) : undefined;

  if (!batch || !ingredient) {
    return (
      <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
        <View style={styles.topBar}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.back()}>
            <ArrowBack size={28} />
          </Pressable>
        </View>
        <Text style={[styles.pageTitle, mobile && styles.pageTitleMobile]}>Zutat-Detail</Text>
        <Text style={styles.pageSubtitle}>Diese Zutat wurde nicht gefunden.</Text>
      </AppBackground>
    );
  }

  const name = ingredient.names[lang]?.one ?? ingredient.names.de.one;
  const detail = buildIngredientDetail(ingredient, batch, recipes, lang, ingredientKnowledgeById.get(ingredient.id), ingredientById);

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={28} />
        </Pressable>
        <View style={styles.topRight}>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => void toggleSaved(ingredient.id)}>
            <BookmarkIcon size={24} />
          </Pressable>
          <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]} onPress={() => router.push('/settings')}>
            <MoreIcon size={24} />
          </Pressable>
        </View>
      </View>

      <Text style={styles.pageTitle}>Zutat-Detail</Text>
      <Text style={styles.pageSubtitle}>Alles über deine Zutat.</Text>

      <View style={[styles.heroCard, !wide && styles.heroCardStack]}>
        <View style={styles.heroArtWrap}>
          <IngredientSpotlight illustrationId={ingredient.illustrationId} name={name} />
        </View>
        <View style={styles.heroInfo}>
          <View style={styles.heroTitleRow}>
            <Text style={styles.heroTitle}>{name}</Text>
            <EditPencil />
          </View>
          <Text style={styles.heroLatin}>{detail.latinName}</Text>
          <View style={styles.tagRow}>
            {detail.tags.map((tag) => <Tag key={tag} label={tag} />)}
          </View>
          <View style={styles.metaLine}>
            <CalendarMini />
            <Text style={styles.metaText}>Haltbar: {detail.shelfLabel}</Text>
            <InfoMini />
          </View>
          <Text style={styles.stockText}>Im Vorrat: {detail.stockLabel}</Text>
        </View>
      </View>

      <View style={[styles.sectionHeadRow, mobile && styles.sectionHeadRowMobile]}>
        <Text style={styles.sectionTitle}>Nährwerte (pro 100 g)</Text>
        <Pressable style={({ pressed }) => [styles.inlineLink, pressed && styles.pressed]}>
          <Text style={styles.inlineLinkText}>Details anzeigen</Text>
          <Chevron size={18} />
        </Pressable>
      </View>
      <View style={styles.nutritionCard}>
        {detail.nutrition.map((item, idx) => (
          <View key={item.label} style={[styles.nutriCell, idx < detail.nutrition.length - 1 && styles.nutriDivider]}>
            <Text style={styles.nutriValue}>{item.value}</Text>
            <Text style={styles.nutriLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>So lagerst du {detail.namePlural} richtig</Text>
      <View style={[styles.storageCard, !wide && styles.storageCardStack]}>
        {detail.storageTips.map((tip, idx) => (
          <View key={tip.title} style={[styles.storageCol, idx < detail.storageTips.length - 1 && (wide ? styles.storageDivider : styles.storageDividerBottom)]}>
            <View style={styles.storageIconWrap}>{storageIcon(tip.icon)}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.storageTitle}>{tip.title}</Text>
              <Text style={styles.storageText}>{tip.text}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.dualRow, !wide && styles.dualRowStack]}>
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Passt gut zu</Text>
          <View style={styles.matchGrid}>
            {detail.pairs.map((pair) => (
              <Pressable key={pair.id} style={({ pressed }) => [styles.pairItem, pressed && styles.pressed]}>
                <IngredientIllustration illustrationId={pair.illustrationId} name={pair.name} size={56} />
                <Text style={styles.pairName}>{pair.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Saison 🌱</Text>
          <Text style={styles.seasonText}>{detail.seasonLabel}</Text>
          <Text style={styles.seasonSub}>{detail.seasonRegion ? `Regional: ${detail.seasonRegion}` : ''}</Text>
          <View style={styles.monthRow}>
            {detail.months.map((m) => (
              <Text key={m} style={styles.monthLabel}>{m}</Text>
            ))}
          </View>
          <View style={styles.monthBarRow}>
            {detail.months.map((m, idx) => (
              <View key={m} style={[styles.monthBar, detail.activeMonths.includes(idx) && styles.monthBarActive]} />
            ))}
          </View>
        </View>
      </View>

      <View style={[styles.sectionHeadRow, mobile && styles.sectionHeadRowMobile]}>
        <Text style={styles.sectionTitle}>Rezepte mit {name} ({detail.relatedRecipes.length})</Text>
        <Pressable style={({ pressed }) => [styles.inlineLink, pressed && styles.pressed]} onPress={() => router.push('/results')}>
          <Text style={styles.inlineLinkText}>Alle anzeigen</Text>
          <Chevron size={18} />
        </Pressable>
      </View>
      <View style={[styles.recipeRow, !wide && styles.recipeRowStack]}>
        {detail.relatedRecipes.map((recipe) => (
          <Pressable key={recipe.id} style={({ pressed }) => [styles.recipeCard, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}>
            <View style={styles.recipeThumb}>
              <DishThumb illustrationId={ingredient.illustrationId} name={name} />
            </View>
            <View style={styles.recipeBody}>
              <Text style={styles.recipeTitle}>{recipe.title}</Text>
              <View style={styles.recipeMetaRow}>
                <Clock size={18} />
                <Text style={styles.recipeMeta}>{recipe.minutes}</Text>
                <PeopleIcon size={18} />
                <Text style={styles.recipeMeta}>{recipe.difficulty}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={[styles.rescueCard, !wide && styles.rescueCardStack]}>
        <View style={styles.rescueMascot}><TinyCoolIngredient illustrationId={ingredient.illustrationId} name={name} /></View>
        <View style={styles.rescueCopy}>
          <Text style={styles.rescueTitle}>Bald schlecht? Was tun?</Text>
          <Text style={styles.rescueQuestion}>{detail.rescueTitle}</Text>
          <Text style={styles.rescueText}>{detail.rescueText}</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.rescueButton, pressed && styles.pressed]}>
          <JarMini />
          <Text style={styles.rescueButtonText}>{detail.rescueAction}</Text>
          <Chevron size={20} />
        </Pressable>
      </View>

      <View style={[styles.actionRow, mobile && styles.actionRowMobile]}>
        <Pressable style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
          <EditPencil />
          <Text style={styles.actionButtonText}>Notiz hinzufügen</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
          <HistoryMini />
          <Text style={styles.actionButtonText}>Verlauf anzeigen</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.actionButton, styles.dangerButton, pressed && styles.pressed]} onPress={async () => { await removeBatch(batch.id); router.replace('/pantry'); }}>
          <Trash size={20} stroke={color.dangerInk} />
          <Text style={styles.dangerButtonText}>Aus Vorrat entfernen</Text>
        </Pressable>
      </View>
    </AppBackground>
  );
}

function buildIngredientDetail(
  ingredient: Ingredient,
  batch: PantryBatch,
  recipes: Recipe[],
  lang: 'de' | 'en',
  knowledge: IngredientKnowledge | undefined,
  ingredientById: Map<string, Ingredient>,
) {
  const plural = ingredient.names[lang]?.other ?? ingredient.names.de.other;
  const qty = batch.quantity != null ? formatNumber(batch.quantity) : '1';
  const unit = batch.unit ?? (lang === 'de' ? 'Stück' : 'piece');
  const stockLabel = `${qty} ${unit}`;

  const shelfLabel = shelfLifeLabel(ingredient, batch.location, lang);
  const tags = knowledge?.tags?.[lang] ?? [categoryLabel(ingredient.category, lang)];
  const nutrition = formatNutrition(knowledge, lang);
  const storageTips = (knowledge?.storageTips?.length ? knowledge.storageTips : fallbackStorageTips(ingredient)).map((tip) => ({
    title: tip.title[lang],
    text: tip.text[lang],
    icon: tip.icon,
  }));
  const pairs = pairingsFor(ingredient, recipes, lang, ingredientById, knowledge?.pairingIngredientIds);
  const matchingRecipes = recipes.filter((r) => r.ingredients.some((ri) => ri.ingredientId === ingredient.id));
  const relatedRecipes = (matchingRecipes.length ? matchingRecipes : recipes)
    .slice(0, 3)
    .map((r) => ({
      id: r.id,
      title: r.title[lang] ?? r.title.de,
      minutes: `${r.prepMin + r.cookMin} Min.`,
      difficulty: r.difficulty === 'easy' ? (lang === 'de' ? 'Einfach' : 'Easy') : (lang === 'de' ? 'Mittel' : 'Medium'),
    }));
  const season = knowledge?.season;
  const rescue = knowledge?.rescue;

  return {
    latinName: knowledge?.latinName ?? (lang === 'de' ? 'Keine Zusatzdaten installiert' : 'No extra data installed'),
    tags,
    shelfLabel,
    stockLabel,
    nutrition,
    storageTips,
    pairs,
    relatedRecipes,
    seasonLabel: season?.label[lang] ?? (lang === 'de' ? 'Keine Saisondaten installiert' : 'No season data installed'),
    seasonRegion: season?.region ?? '',
    months: lang === 'de'
      ? ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
      : ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    activeMonths: season?.activeMonths ?? [],
    rescueTitle: rescue?.title[lang] ?? (lang === 'de' ? 'Nicht mehr ganz perfekt?' : 'Not quite perfect anymore?'),
    rescueText: rescue?.text[lang] ?? (lang === 'de'
      ? 'Prüfe Geruch, Aussehen und Konsistenz. Bei Unsicherheit oder Schimmel nicht verwenden.'
      : 'Check smell, appearance and texture. Do not use when uncertain or mouldy.'),
    rescueAction: rescue?.actionLabel?.[lang] ?? (lang === 'de' ? 'Mehr erfahren' : 'Learn more'),
    namePlural: plural,
    sourceNote: knowledge?.sourceNote?.[lang],
  };
}

function categoryLabel(category: Ingredient['category'], lang: 'de' | 'en') {
  const de: Record<Ingredient['category'], string> = {
    vegetable: 'Gemüse', fruit: 'Obst', herb: 'Kräuter', protein: 'Protein', dairy: 'Milchprodukt',
    grain: 'Getreide', canned: 'Vorrat', oil: 'Basis', sauce: 'Würze', spice: 'Gewürz', baking: 'Backen', other: 'Zutat',
  };
  const en: Record<Ingredient['category'], string> = {
    vegetable: 'Vegetable', fruit: 'Fruit', herb: 'Herb', protein: 'Protein', dairy: 'Dairy',
    grain: 'Grain', canned: 'Pantry', oil: 'Oil', sauce: 'Sauce', spice: 'Spice', baking: 'Baking', other: 'Ingredient',
  };
  return (lang === 'de' ? de : en)[category];
}

function formatNutrition(knowledge: IngredientKnowledge | undefined, lang: 'de' | 'en') {
  const n = knowledge?.nutritionPer100g;
  const missing = '—';
  return [
    { value: n?.energyKcal != null ? formatNumber(n.energyKcal) : missing, label: 'kcal' },
    { value: n?.proteinG != null ? `${formatNumber(n.proteinG)} g` : missing, label: lang === 'de' ? 'Protein' : 'Protein' },
    { value: n?.fatG != null ? `${formatNumber(n.fatG)} g` : missing, label: lang === 'de' ? 'Fett' : 'Fat' },
    { value: n?.carbohydratesG != null ? `${formatNumber(n.carbohydratesG)} g` : missing, label: lang === 'de' ? 'Kohlenhydrate' : 'Carbohydrates' },
    { value: n?.fiberG != null ? `${formatNumber(n.fiberG)} g` : missing, label: lang === 'de' ? 'Ballaststoffe' : 'Fibre' },
    { value: n?.waterPercent != null ? `${formatNumber(n.waterPercent)} %` : missing, label: lang === 'de' ? 'Wasser' : 'Water' },
  ];
}

function fallbackStorageTips(ingredient: Ingredient) {
  const inFridge = ingredient.defaultLocation === 'fridge';
  return [
    {
      id: 'default-location',
      title: { de: inFridge ? 'Im Kühlschrank' : 'Passend lagern', en: inFridge ? 'In the fridge' : 'Store appropriately' },
      text: {
        de: inFridge ? 'Im Gemüse- oder Kühlfach lagern und Feuchtigkeit vermeiden.' : 'An einem trockenen, sauberen Ort lagern.',
        en: inFridge ? 'Keep chilled and avoid excess moisture.' : 'Store in a clean, dry place.',
      },
      icon: (inFridge ? 'fridge' : 'container') as IngredientStorageTipIcon,
    },
  ];
}

function pairingsFor(
  ingredient: Ingredient,
  recipes: Recipe[],
  lang: 'de' | 'en',
  ingredientById: Map<string, Ingredient>,
  preferredIds?: string[],
) {
  const ids: string[] = [];
  const add = (id: string) => {
    if (id !== ingredient.id && ingredientById.has(id) && !ids.includes(id)) ids.push(id);
  };
  for (const id of preferredIds ?? []) add(id);
  if (ids.length < 4) {
    const matches = recipes.filter((r) => r.ingredients.some((ri) => ri.ingredientId === ingredient.id));
    for (const recipe of matches) {
      for (const entry of recipe.ingredients) add(entry.ingredientId);
      if (ids.length >= 4) break;
    }
  }
  return ids.slice(0, 4).map((id) => {
    const item = ingredientById.get(id)!;
    return {
      id,
      name: item.names[lang]?.one ?? item.names.de.one,
      illustrationId: item.illustrationId,
    };
  });
}

function shelfLifeLabel(ingredient: Ingredient, location: StorageLocation | undefined, lang: 'de' | 'en') {
  const target = location && ingredient.shelfLife?.[location]
    ? ingredient.shelfLife[location]
    : ingredient.defaultLocation && ingredient.shelfLife?.[ingredient.defaultLocation]
      ? ingredient.shelfLife[ingredient.defaultLocation]
      : undefined;
  if (!target) return lang === 'de' ? 'keine Schätzung' : 'no estimate';
  const [min, max] = target;
  if (max >= 30) {
    const minWeeks = Math.max(1, Math.round(min / 7));
    const maxWeeks = Math.max(minWeeks, Math.round(max / 7));
    return lang === 'de' ? `ca. ${minWeeks}–${maxWeeks} Wochen` : `about ${minWeeks}–${maxWeeks} weeks`;
  }
  return lang === 'de' ? `ca. ${min}–${max} Tage` : `about ${min}–${max} days`;
}

function storageIcon(icon: IngredientStorageTipIcon) {
  if (icon === 'fridge' || icon === 'freezer') return <FridgeMini />;
  if (icon === 'airflow' || icon === 'cool-dark') return <FanMini />;
  return <CrateMini />;
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : value.toLocaleString('de-DE');
}

function Tag({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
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

function IngredientSpotlight({ illustrationId, name }: { illustrationId?: string; name: string }) {
  return (
    <View style={styles.spotlightWrap}>
      <IngredientIllustration illustrationId={illustrationId} name={name} size={168} />
      <View style={styles.spotlightUnderline} />
    </View>
  );
}

function DishThumb({ illustrationId, name }: { illustrationId?: string; name: string }) {
  return (
    <View style={styles.dishThumbWrap}>
      <Svg width="100%" height="100%" viewBox="0 0 170 118" style={StyleSheet.absoluteFillObject}>
        <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M18 65 Q21 31 85 31 Q149 31 152 65 Q149 89 128 96 H42 Q21 90 18 65 Z" fill={color.surface} />
          <Path d="M35 61 Q55 48 85 49 Q115 48 136 61" />
          <Path d="M30 59 Q48 71 61 55 Q73 67 85 54 Q97 66 109 55 Q121 66 138 59" strokeWidth={1.3} />
          <Path d="M24 78 Q44 82 84 82 Q124 82 146 78" strokeWidth={1.3} />
          <Path d="M78 23 Q73 15 78 8 M92 22 Q88 13 93 6" strokeWidth={1.4} />
        </G>
      </Svg>
      <View style={styles.dishThumbIngredient}>
        <IngredientIllustration illustrationId={illustrationId} name={name} size={54} />
      </View>
    </View>
  );
}

function FanMini() {
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="20" cy="16" r="6" />
        <Path d="M20 22 V34" />
        <Path d="M15 34 H25" />
        <Path d="M20 10 Q8 8 10 18 Q14 20 20 16" />
        <Path d="M26 13 Q32 5 36 14 Q34 20 28 19" />
        <Path d="M16 18 Q10 28 19 30 Q24 27 22 21" />
      </G>
    </Svg>
  );
}

function FridgeMini() {
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="12" y="5" width="16" height="28" rx="3" />
        <Line x1="12" y1="18" x2="28" y2="18" />
        <Line x1="16" y1="10" x2="16" y2="14" />
        <Line x1="16" y1="22" x2="16" y2="29" />
        <Circle cx="29" cy="29" r="6" />
        <Line x1="26" y1="26" x2="32" y2="32" />
      </G>
    </Svg>
  );
}

function CrateMini() {
  return (
    <Svg width={42} height={40} viewBox="0 0 42 40">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="7" y="15" width="28" height="16" rx="2" />
        <Line x1="7" y1="20" x2="35" y2="20" />
        <Line x1="7" y1="25" x2="35" y2="25" />
        <Line x1="15" y1="15" x2="15" y2="31" />
        <Line x1="27" y1="15" x2="27" y2="31" />
        <Path d="M14 12 Q16 7 21 9 Q26 7 28 12" />
      </G>
    </Svg>
  );
}

function EditPencil() {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M6 19 L17 8 L20 11 L9 22 L5 23 Z" />
        <Path d="M15 10 L18 13" />
      </G>
    </Svg>
  );
}

function CalendarMini() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="4" y="6" width="16" height="14" rx="2" />
        <Line x1="8" y1="4" x2="8" y2="8" />
        <Line x1="16" y1="4" x2="16" y2="8" />
        <Line x1="4" y1="10" x2="20" y2="10" />
      </G>
    </Svg>
  );
}

function InfoMini() {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <G stroke={color.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="10" cy="10" r="8" />
        <Line x1="10" y1="8" x2="10" y2="14" />
        <Circle cx="10" cy="5.5" r="0.8" fill={color.ink} />
      </G>
    </Svg>
  );
}

function TinyCoolIngredient({ illustrationId, name }: { illustrationId?: string; name: string }) {
  return (
    <View style={styles.coolWrap}>
      <IngredientIllustration illustrationId={illustrationId} name={name} size={72} />
      <View style={styles.coolFace}><Text style={styles.coolFaceText}>😎</Text></View>
    </View>
  );
}

function JarMini() {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="7" y="8" width="12" height="13" rx="2" />
        <Rect x="9" y="5" width="8" height="3" rx="1" />
        <Path d="M11 15 Q13 12 15 15" />
      </G>
    </Svg>
  );
}

function HistoryMini() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <G stroke={color.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4 12 A8 8 0 1 0 7 6" />
        <Polyline points="4 4 4 10 10 10" />
        <Line x1="12" y1="8" x2="12" y2="13" />
        <Line x1="12" y1="13" x2="15" y2="15" />
      </G>
    </Svg>
  );
}

const styles = StyleSheet.create({
  pageTitleMobile: { fontSize: 30, lineHeight: 35 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  sectionHeadRowMobile: { alignItems: 'flex-start', flexDirection: 'column' },
  actionRowMobile: { flexDirection: 'column' },
  bottomNavMobile: { paddingHorizontal: 2 },
  topRight: { flexDirection: 'row', gap: 12 },
  lightSquare: {
    width: 50, height: 50, borderRadius: 16, borderWidth: 1.8, borderColor: color.ink,
    backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center',
  },
  pageTitle: { ...type.title, fontSize: 42, lineHeight: 46, fontFamily: handFont, marginTop: 12 },
  pageSubtitle: { ...type.bodyBig, fontSize: 20, lineHeight: 26, fontFamily: handFont, marginTop: 6, marginBottom: 10 },

  heroCard: { borderWidth: 1.8, borderColor: color.ink, borderRadius: 24, backgroundColor: color.surface, padding: 20, flexDirection: 'row', gap: 24, alignItems: 'center' },
  heroCardStack: { flexDirection: 'column', alignItems: 'stretch' },
  heroArtWrap: { width: '100%', maxWidth: 280, alignItems: 'center', justifyContent: 'center' },
  spotlightWrap: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  spotlightUnderline: { marginTop: 6, width: 120, borderTopWidth: 2, borderColor: color.ink },
  heroInfo: { flex: 1, alignSelf: 'stretch', justifyContent: 'center' },
  heroTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroTitle: { ...type.title, fontSize: 30, lineHeight: 38, fontFamily: handFont },
  heroLatin: { ...type.bodyBig, fontSize: 18, lineHeight: 24, fontFamily: handFont, marginTop: 6 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  tag: { borderWidth: 1.6, borderColor: color.ink, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: color.surface },
  tagText: { ...type.body, fontFamily: handFont, fontSize: 16 },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, flexWrap: 'wrap' },
  metaText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18, lineHeight: 24 },
  stockText: { ...type.bodyBig, fontFamily: handFont, fontSize: 20, lineHeight: 26, marginTop: 16 },

  sectionHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 8, gap: 12 },
  sectionTitle: { ...type.title, fontSize: 21, lineHeight: 27, fontFamily: handFont },
  inlineLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  inlineLinkText: { ...type.body, fontFamily: handFont, fontSize: 18 },

  nutritionCard: { borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  nutriCell: { flexGrow: 1, flexBasis: 105, minHeight: 92, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 14 },
  nutriDivider: { borderRightWidth: 1.2, borderColor: color.divider },
  nutriValue: { ...type.title, fontSize: 20, fontFamily: handFont },
  nutriLabel: { ...type.body, fontFamily: handFont, fontSize: 16, marginTop: 4, textAlign: 'center' },

  storageCard: { borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, flexDirection: 'row', marginTop: 8 },
  storageCardStack: { flexDirection: 'column' },
  storageCol: { flex: 1, flexDirection: 'row', gap: 14, padding: 18, alignItems: 'flex-start' },
  storageDivider: { borderRightWidth: 1.2, borderColor: color.divider },
  storageDividerBottom: { borderBottomWidth: 1.2, borderColor: color.divider },
  storageIconWrap: { width: 50, alignItems: 'center', paddingTop: 4 },
  storageTitle: { ...type.title, fontSize: 20, lineHeight: 25, fontFamily: handFont },
  storageText: { ...type.body, fontFamily: handFont, fontSize: 18, lineHeight: 25, marginTop: 6 },

  dualRow: { flexDirection: 'row', gap: 18, marginTop: 18 },
  dualRowStack: { flexDirection: 'column' },
  panelCard: { flex: 1, borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 18 },
  panelTitle: { ...type.title, fontSize: 20, lineHeight: 26, fontFamily: handFont, marginBottom: 12 },
  matchGrid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  pairItem: { flexGrow: 1, flexBasis: 90, minWidth: 78, alignItems: 'center', gap: 8 },
  pairName: { ...type.body, fontFamily: handFont, fontSize: 17, textAlign: 'center' },
  seasonText: { ...type.bodyBig, fontFamily: handFont, fontSize: 17 },
  seasonSub: { ...type.muted, fontFamily: handFont, fontSize: 15, marginTop: 4 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  monthLabel: { ...type.body, fontFamily: handFont, fontSize: 16, width: 18, textAlign: 'center' },
  monthBarRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  monthBar: { flex: 1, height: 12, borderRadius: 999, backgroundColor: '#E8E3D9', borderWidth: 1, borderColor: color.divider },
  monthBarActive: { backgroundColor: '#BEDDAF', borderColor: '#9EBF90' },

  recipeRow: { flexDirection: 'row', gap: 16, marginTop: 4 },
  recipeRowStack: { flexDirection: 'column' },
  recipeCard: { flex: 1, borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden' },
  recipeThumb: { height: 150, backgroundColor: color.paper, borderBottomWidth: 1.2, borderColor: color.divider },
  dishThumbWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dishThumbIngredient: { marginTop: 8 },
  recipeBody: { padding: 14 },
  recipeTitle: { ...type.title, fontSize: 20, lineHeight: 25, fontFamily: handFont },
  recipeMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  recipeMeta: { ...type.body, fontFamily: handFont, fontSize: 17, marginRight: 10 },

  rescueCard: { borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 18, flexDirection: 'row', gap: 18, alignItems: 'center', marginTop: 18 },
  rescueCardStack: { flexDirection: 'column', alignItems: 'stretch' },
  rescueMascot: { width: 120, alignItems: 'center' },
  rescueCopy: { flex: 1 },
  rescueTitle: { ...type.title, fontSize: 21, lineHeight: 26, fontFamily: handFont },
  rescueQuestion: { ...type.title, fontSize: 18, lineHeight: 24, fontFamily: handFont, marginTop: 10 },
  rescueText: { ...type.body, fontFamily: handFont, fontSize: 18, lineHeight: 26, marginTop: 6 },
  rescueButton: { minWidth: 0, width: '100%', alignSelf: 'stretch', borderWidth: 1.8, borderColor: color.ink, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rescueButtonText: { ...type.title, fontSize: 18, lineHeight: 24, fontFamily: handFont, flex: 1 },
  coolWrap: { position: 'relative' },
  coolFace: { position: 'absolute', right: 0, top: 4 },
  coolFaceText: { fontSize: 21 },

  actionRow: { flexDirection: 'row', gap: 14, marginTop: 18, flexWrap: 'wrap' },
  actionButton: { flexGrow: 1, flexBasis: 190, minHeight: 60, borderWidth: 1.8, borderColor: color.ink, borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  actionButtonText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18 },
  dangerButton: { borderColor: color.dangerInk, backgroundColor: color.dangerBg },
  dangerButtonText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18, color: color.dangerInk },

  bottomNav: { marginTop: 22, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, paddingVertical: 12, paddingHorizontal: 10, flexDirection: 'row', justifyContent: 'space-between' },
  bottomItem: { flex: 1, alignItems: 'center', gap: 4 },
  bottomIcon: { minHeight: 32, justifyContent: 'center' },
  bottomLabel: { ...type.body, fontFamily: handFont, fontSize: 12, textAlign: 'center' },
  bottomLabelActive: { fontWeight: '700' },
  bottomUnderline: { marginTop: 3, height: 3, width: 48, borderRadius: 4, backgroundColor: color.ink },
  bottomUnderlineSpacer: { marginTop: 3, height: 3, width: 48 },
  pressed: { opacity: 0.84 },
});
