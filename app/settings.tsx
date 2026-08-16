import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FutterButton } from '@/components/FutterButton';
import { FutterCard } from '@/components/FutterCard';
import type { Allergen, DietTag, Lang, StoveScale } from '@/domain/types';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { color, space, type } from '@/design/tokens';

type LanguageChoice = 'auto' | Lang;

const LANGS: Array<{ id: LanguageChoice; label: string }> = [
  { id: 'auto', label: 'Automatisch' },
  { id: 'en', label: 'English' },
  { id: 'de', label: 'Deutsch' },
];

const STOVE_SCALES: StoveScale[] = ['1-6', '1-9', '1-10', 'gas', 'induction', 'unknown'];
const ALLERGENS: Allergen[] = ['gluten', 'egg', 'milk', 'nuts', 'peanut', 'soy', 'fish', 'shellfish', 'sesame'];
const DIETS: DietTag[] = ['vegan', 'vegetarian', 'glutenFree', 'lactoseFree'];
const SPICES: Array<'mild' | 'medium' | 'hot'> = ['mild', 'medium', 'hot'];

export default function SettingsScreen() {
  const { lang, settings, updateSettings, resetTaste } = useAppState();
  const s = stringsFor(lang);

  const toggle = <T extends string>(list: readonly T[], v: T): T[] =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

  return (
    <AppBackground>
      <ScreenHeader title={s.settingsTitle} />

      <Section title={s.language} note={settings.languageMode === 'auto' ? s.languageAutomaticNote : undefined}>
        <ChipRow
          options={LANGS.map((l) => ({ id: l.id, label: l.id === 'auto' ? s.languageAutomatic : l.label }))}
          selected={settings.languageMode === 'auto' ? 'auto' : settings.lang}
          onSelect={(id) => {
            if (id === 'auto') void updateSettings({ languageMode: 'auto' });
            else void updateSettings({ lang: id, languageMode: 'manual' });
          }}
        />
      </Section>

      <Section title={s.stoveScaleLabel}>
        <ChipRow
          options={STOVE_SCALES.map((sc) => ({ id: sc, label: labelFor(sc, s) }))}
          selected={settings.stoveScale}
          onSelect={(id) => updateSettings({ stoveScale: id })}
        />
      </Section>

      <Section title={s.allergiesLabel} note={s.allergiesNote}>
        <ChipRowMulti
          options={ALLERGENS.map((a) => ({ id: a, label: allergenLabel(a, s) }))}
          selected={settings.allergens}
          onToggle={(id) => updateSettings({ allergens: toggle(settings.allergens, id) })}
        />
      </Section>

      <Section title={s.dietLabel}>
        <ChipRowMulti
          options={DIETS.map((d) => ({ id: d, label: dietLabel(d, s) }))}
          selected={settings.dietTags}
          onToggle={(id) => updateSettings({ dietTags: toggle(settings.dietTags, id) })}
        />
      </Section>

      <Section title={s.spiceLabel}>
        <ChipRow
          options={SPICES.map((x) => ({ id: x, label: spiceLabel(x, s) }))}
          selected={settings.spice}
          onSelect={(id) => updateSettings({ spice: id })}
        />
      </Section>

      <View style={{ marginTop: space.xl, gap: space.sm }}>
        <FutterButton label={s.remindersOpen} variant="outline" onPress={() => router.push('/reminders')} />
        <FutterButton label={s.privacyTitle} variant="outline" onPress={() => router.push('/privacy')} />
        <FutterButton label={s.aboutTitle} variant="outline" onPress={() => router.push('/about')} />
        <FutterButton label={s.tasteReset} variant="outline" onPress={() => void resetTaste()} />
      </View>
    </AppBackground>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.h}>{title}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <FutterCard padding="md">{children}</FutterCard>
    </View>
  );
}

function ChipRow<T extends string>({ options, selected, onSelect }: { options: Array<{ id: T; label: string }>; selected: T; onSelect: (id: T) => void }) {
  return (
    <View style={styles.chipRow}>
      {options.map((o) => (
        <FutterButton
          key={o.id}
          small
          variant={selected === o.id ? 'primary' : 'outline'}
          label={o.label}
          onPress={() => onSelect(o.id)}
        />
      ))}
    </View>
  );
}

function ChipRowMulti<T extends string>({ options, selected, onToggle }: { options: Array<{ id: T; label: string }>; selected: T[]; onToggle: (id: T) => void }) {
  return (
    <View style={styles.chipRow}>
      {options.map((o) => (
        <FutterButton
          key={o.id}
          small
          variant={selected.includes(o.id) ? 'primary' : 'outline'}
          label={o.label}
          onPress={() => onToggle(o.id)}
        />
      ))}
    </View>
  );
}

function labelFor(sc: StoveScale, s: ReturnType<typeof stringsFor>): string {
  return sc === 'unknown' ? s.stoveUnknown : sc;
}

function allergenLabel(a: Allergen, s: ReturnType<typeof stringsFor>): string {
  return a;
}

function spiceLabel(x: 'mild' | 'medium' | 'hot', s: ReturnType<typeof stringsFor>): string {
  switch (x) {
    case 'mild': return s.spiceMild;
    case 'medium': return s.spiceMediumLevel;
    case 'hot': return s.spiceHot;
  }
}

function dietLabel(d: DietTag, s: ReturnType<typeof stringsFor>): string {
  switch (d) {
    case 'vegan': return s.constraintVegan;
    case 'vegetarian': return s.constraintVegetarian;
    case 'glutenFree': return 'gluten-free';
    case 'lactoseFree': return 'lactose-free';
  }
}

const styles = StyleSheet.create({
  section: { marginBottom: space.lg },
  h: { ...type.h2, marginBottom: space.sm },
  note: { ...type.muted, marginBottom: space.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
