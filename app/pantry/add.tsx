import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { ArrowBack, Chevron, Plus, Trash } from '@/illustrations/icons';
import { CameraIcon, MicIcon } from '@/illustrations/HomeArt';
import { ManualPadArt, NoteChefHero, TipPotato, VegBasketArt } from '@/illustrations/PantryArt';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function AddIngredientScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState('');
  const { pantry, ingredientById, pantryInputHistory, clearPantryInputHistory } = useAppState();

  const recent = useMemo(() => [...pantry]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, phone ? 4 : 6)
    .flatMap((batch) => {
      const ingredient = ingredientById.get(batch.ingredientId);
      return ingredient ? [{ batch, ingredient }] : [];
    }), [pantry, ingredientById, phone]);

  const openReview = (raw = query) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    router.push({ pathname: '/pantry/review', params: { q: trimmed, source: 'typed' } });
  };

  return (
    <AppBackground>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={25} />
        </Pressable>
        <Text style={styles.statusText}>Offline · lokale Erkennung</Text>
      </View>

      <View style={[styles.hero, phone && styles.heroPhone]}>
        <View style={styles.heroCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>Zutat hinzufügen</Text>
          <Text style={styles.subtitle}>Schreib mehrere Zutaten in einem Satz. Danach prüfst du alles, bevor es in den Vorrat kommt.</Text>
        </View>
        <NoteChefHero width={phone ? 128 : 230} />
      </View>

      <View style={styles.inputCard}>
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => openReview()}
          placeholder="z. B. 2 Karotten, Milch 1 Liter"
          placeholderTextColor={color.muted}
          returnKeyType="next"
          blurOnSubmit={false}
          style={styles.input}
        />
        <Pressable
          accessibilityLabel="Eingabe prüfen"
          style={({ pressed }) => [styles.parseButton, !query.trim() && styles.parseButtonDisabled, pressed && styles.pressed]}
          onPress={() => openReview()}
        >
          <Chevron size={22} stroke={color.onCharcoal} />
        </Pressable>
      </View>
      <Text style={styles.examples}>Versteht Mengen wie „500 g Reis“, „eine halbe Zwiebel“ und „Milch, 0,5 Liter“.</Text>

      <View style={styles.orRow}><View style={styles.line} /><Text style={styles.orText}>ODER</Text><View style={styles.line} /></View>

      <View style={[styles.optionGrid, phone && styles.optionGridPhone]}>
        <OptionCard
          title="Aus Liste wählen"
          subtitle="Alle Zutaten aus installierten Paketen"
          art={<VegBasketArt width={84} />}
          label="Liste öffnen"
          onPress={() => router.push('/pantry/select')}
        />
        <OptionCard
          title="Manuell eintragen"
          subtitle="Menge, Lagerort und Datum selbst setzen"
          art={<ManualPadArt width={76} />}
          label="Eintragen"
          onPress={() => router.push('/pantry/manual')}
        />
        <OptionCard
          title="Barcode scannen"
          subtitle="EAN oder UPC lokal erkennen und einmalig zuordnen"
          art={<CameraIcon size={54} />}
          label="Scanner öffnen"
          onPress={() => router.push('/pantry/scan')}
        />
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Zuletzt hinzugefügt</Text>
        <Pressable style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]} onPress={() => router.push('/pantry')}>
          <Text style={styles.linkText}>Zum Vorrat</Text><Chevron size={18} />
        </Pressable>
      </View>

      {recent.length ? (
        <View style={styles.recentGrid}>
          {recent.map(({ batch, ingredient }) => (
            <Pressable
              key={batch.id}
              style={({ pressed }) => [styles.recentCard, pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/pantry/[id]', params: { id: batch.id } })}
            >
              <IngredientIllustration illustrationId={ingredient.illustrationId} name={ingredient.names.de.one} size={56} />
              <View style={styles.recentCopy}>
                <Text style={styles.recentTitle}>{ingredient.names.de.one}</Text>
                <Text style={styles.recentMeta}>{formatQuantity(batch.quantity, batch.unit)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.emptyRecent}><Text style={styles.emptyRecentText}>Noch nichts im Vorrat. Deine erste Eingabe erscheint danach hier.</Text></View>
      )}

      <View style={styles.tipCard}>
        <TipPotato width={phone ? 64 : 78} />
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>Die Erkennung entscheidet nicht allein</Text>
          <Text style={styles.tipText}>Du bekommst immer eine Prüfansicht. Unbekannte Begriffe werden nicht still als andere Lebensmittel gespeichert.</Text>
        </View>
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Eingabe-Verlauf</Text>
        {pantryInputHistory.length ? (
          <Pressable style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]} onPress={() => void clearPantryInputHistory()}>
            <Trash size={17} /><Text style={styles.linkText}>Leeren</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.historyCard}>
        {pantryInputHistory.length ? pantryInputHistory.slice(0, 8).map((entry, index) => (
          <Pressable
            key={entry.id}
            style={({ pressed }) => [styles.historyRow, index < Math.min(7, pantryInputHistory.length - 1) && styles.historyDivider, pressed && styles.pressed]}
            onPress={() => { setQuery(entry.raw); openReview(entry.raw); }}
          >
            <View style={styles.historyIcon}><MicIcon size={20} /></View>
            <View style={styles.historyCopy}>
              <Text style={styles.historyText} numberOfLines={2}>„{entry.raw}“</Text>
              <Text style={styles.historyMeta}>{entry.ingredientIds.length} erkannt · {formatDateTime(entry.createdAt)}</Text>
            </View>
            <Chevron size={18} />
          </Pressable>
        )) : (
          <Text style={styles.historyEmpty}>Bestätigte Texteingaben werden nur lokal auf diesem Gerät gespeichert.</Text>
        )}
      </View>

      <AppBottomNav active="pantry" />
    </AppBackground>
  );
}

function OptionCard({ title, subtitle, art, label, onPress, disabled }: { title: string; subtitle: string; art: ReactNode; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <View style={styles.optionCard}>
      <View style={styles.optionTop}>
        <View style={styles.optionArt}>{art}</View>
        <View style={styles.optionCopy}>
          <Text style={styles.optionTitle}>{title}</Text>
          <Text style={styles.optionSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <Pressable disabled={disabled} accessibilityState={{ disabled: !!disabled }} style={({ pressed }) => [styles.optionButton, disabled && styles.optionButtonDisabled, pressed && !disabled && styles.pressed]} onPress={onPress}>
        <Plus size={18} stroke={color.onCharcoal} />
        <Text style={styles.optionButtonText}>{label}</Text>
      </Pressable>
    </View>
  );
}

function formatQuantity(quantity?: number, unit?: string): string {
  if (quantity == null) return unit || 'ohne Mengenangabe';
  const value = Number.isInteger(quantity) ? String(quantity) : String(quantity).replace('.', ',');
  return `${value} ${unit ?? ''}`.trim();
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date);
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  statusText: { ...type.muted, fontFamily: handFont, fontSize: 13, textAlign: 'right' },
  hero: { marginTop: 10, minHeight: 190, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 18 },
  heroPhone: { minHeight: 150, alignItems: 'flex-end' },
  heroCopy: { flex: 1, minWidth: 0 },
  title: { ...type.title, fontFamily: handFont, fontSize: 43, lineHeight: 48 },
  titlePhone: { fontSize: 32, lineHeight: 37 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 7 },
  inputCard: { minHeight: 62, borderWidth: 1.7, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, paddingLeft: 15, paddingRight: 7, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { ...type.body, fontFamily: handFont, fontSize: 18, color: color.ink, flex: 1, minWidth: 0, paddingVertical: 14 },
  parseButton: { width: 48, height: 48, borderRadius: 14, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  parseButtonDisabled: { opacity: 0.42 },
  examples: { ...type.muted, fontFamily: handFont, fontSize: 13, lineHeight: 19, marginTop: 7 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18 },
  line: { flex: 1, borderTopWidth: 1, borderColor: color.divider },
  orText: { ...type.muted, fontFamily: handFont, fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  optionGridPhone: { flexDirection: 'column' },
  optionCard: { flexGrow: 1, flexBasis: 240, borderWidth: 1.4, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 14, gap: 13 },
  optionTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionArt: { width: 82, minHeight: 72, alignItems: 'center', justifyContent: 'center' },
  optionCopy: { flex: 1, minWidth: 0 },
  optionTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 25 },
  optionSubtitle: { ...type.muted, fontFamily: handFont, fontSize: 14, lineHeight: 19, marginTop: 3 },
  optionButton: { minHeight: 46, borderRadius: 13, backgroundColor: color.charcoal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 12 },
  optionButtonDisabled: { opacity: 0.45 },
  optionButtonText: { ...type.button, fontFamily: handFont, color: color.onCharcoal, fontSize: 15 },
  sectionHead: { marginTop: 20, marginBottom: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sectionTitle: { ...type.title, fontFamily: handFont, fontSize: 22, lineHeight: 27 },
  linkButton: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 4 },
  linkText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  recentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  recentCard: { flexGrow: 1, flexBasis: 180, minHeight: 82, borderWidth: 1.2, borderColor: color.divider, borderRadius: 16, backgroundColor: color.surface, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 11 },
  recentCopy: { flex: 1, minWidth: 0 },
  recentTitle: { ...type.title, fontFamily: handFont, fontSize: 17, lineHeight: 21 },
  recentMeta: { ...type.muted, fontFamily: handFont, fontSize: 13, marginTop: 3 },
  emptyRecent: { borderWidth: 1.2, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 16, padding: 16, backgroundColor: color.surface },
  emptyRecentText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22 },
  tipCard: { marginTop: 18, borderWidth: 1.3, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipCopy: { flex: 1, minWidth: 0 },
  tipTitle: { ...type.title, fontFamily: handFont, fontSize: 18, lineHeight: 23 },
  tipText: { ...type.body, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 4 },
  historyCard: { borderWidth: 1.2, borderColor: color.divider, borderRadius: 16, overflow: 'hidden', backgroundColor: color.surface },
  historyRow: { minHeight: 66, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 10 },
  historyDivider: { borderBottomWidth: 1, borderColor: color.divider },
  historyIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  historyCopy: { flex: 1, minWidth: 0 },
  historyText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 20 },
  historyMeta: { ...type.muted, fontFamily: handFont, fontSize: 12, marginTop: 3 },
  historyEmpty: { ...type.body, fontFamily: handFont, fontSize: 14, lineHeight: 21, padding: 16 },
  pressed: { opacity: 0.72 },
});
