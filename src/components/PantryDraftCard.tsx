import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import type { Ingredient, StorageLocation } from '@/domain/types';
import type { PantryBatchDraft } from '@/domain/pantry/batchDraft';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { Trash } from '@/illustrations/icons';
import { color, type } from '@/design/tokens';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

const UNITS = ['Stück', 'g', 'kg', 'ml', 'l', 'Bund', 'Dose', 'Packung'];
const LOCATIONS: Array<{ id: StorageLocation; label: string }> = [
  { id: 'fridge', label: 'Kühlschrank' },
  { id: 'freezer', label: 'Gefrierfach' },
  { id: 'pantry', label: 'Vorratsschrank' },
  { id: 'counter', label: 'Arbeitsfläche' },
  { id: 'cellar', label: 'Keller' },
];

interface Props {
  draft: PantryBatchDraft;
  ingredient: Ingredient;
  onChange: (next: PantryBatchDraft) => void;
  onRemove?: () => void;
}

export function PantryDraftCard({ draft, ingredient, onChange, onRemove }: Props) {
  const name = ingredient.names.de.one;
  const patch = (values: Partial<PantryBatchDraft>) => onChange({ ...draft, ...values });

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={styles.ingredientArt}>
          <IngredientIllustration illustrationId={ingredient.illustrationId} name={name} size={64} />
        </View>
        <View style={styles.headCopy}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.sourceText} numberOfLines={2}>Erkannt aus: „{draft.raw}“</Text>
          {draft.confidence === 'fuzzy' ? <Text style={styles.fuzzy}>Schreibweise automatisch korrigiert</Text> : null}
        </View>
        {onRemove ? (
          <Pressable accessibilityLabel={`${name} entfernen`} style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]} onPress={onRemove}>
            <Trash size={20} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.twoColumns}>
        <Field label="Menge">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={draft.quantityText}
            onChangeText={(quantityText) => patch({ quantityText })}
            keyboardType="decimal-pad"
            placeholder="optional"
            placeholderTextColor={color.muted}
            style={styles.input}
          />
        </Field>
        <Field label="Einheit">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={draft.unit}
            onChangeText={(unit) => patch({ unit })}
            placeholder="z. B. Stück"
            placeholderTextColor={color.muted}
            style={styles.input}
          />
        </Field>
      </View>

      <View style={styles.chipRow}>
        {UNITS.map((unit) => (
          <ChoiceChip key={unit} label={unit} selected={draft.unit === unit} onPress={() => patch({ unit })} />
        ))}
      </View>

      <Text style={styles.label}>Lagerort</Text>
      <View style={styles.chipRow}>
        {LOCATIONS.map((location) => (
          <ChoiceChip
            key={location.id}
            label={location.label}
            selected={draft.location === location.id}
            onPress={() => patch({ location: location.id })}
          />
        ))}
      </View>

      <View style={styles.dateGrid}>
        <Field label="Gekauft / erhalten">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={draft.purchaseDate}
            onChangeText={(purchaseDate) => patch({ purchaseDate })}
            placeholder="JJJJ-MM-TT"
            placeholderTextColor={color.muted}
            autoCapitalize="none"
            style={styles.input}
          />
        </Field>
        <Field label="MHD (optional)">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={draft.bestBeforeDate}
            onChangeText={(bestBeforeDate) => patch({ bestBeforeDate })}
            placeholder="JJJJ-MM-TT"
            placeholderTextColor={color.muted}
            autoCapitalize="none"
            style={styles.input}
          />
        </Field>
        <Field label="Verbrauchsdatum (optional)">
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={draft.useByDate}
            onChangeText={(useByDate) => patch({ useByDate })}
            placeholder="JJJJ-MM-TT"
            placeholderTextColor={color.muted}
            autoCapitalize="none"
            style={styles.input}
          />
        </Field>
      </View>

      <Field label="Notiz (optional)">
        <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
          value={draft.notes}
          onChangeText={(notes) => patch({ notes })}
          placeholder="z. B. bereits geöffnet"
          placeholderTextColor={color.muted}
          style={[styles.input, styles.notes]}
          multiline
        />
      </Field>
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.6,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    padding: 16,
    gap: 14,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ingredientArt: { width: 74, height: 74, alignItems: 'center', justifyContent: 'center', backgroundColor: color.paper, borderRadius: 16 },
  headCopy: { flex: 1, minWidth: 0 },
  name: { ...type.title, fontFamily: handFont, fontSize: 24, lineHeight: 29 },
  sourceText: { ...type.muted, fontFamily: handFont, fontSize: 14, lineHeight: 19, marginTop: 3 },
  fuzzy: { ...type.muted, color: color.warnInk, fontFamily: handFont, fontSize: 13, marginTop: 4 },
  removeButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1.4, borderColor: color.ink, borderRadius: 13 },
  twoColumns: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  dateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  field: { flexGrow: 1, flexBasis: 190, minWidth: 0 },
  label: { ...type.body, fontFamily: handFont, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  input: {
    ...type.body,
    fontFamily: handFont,
    minHeight: 48,
    borderWidth: 1.3,
    borderColor: color.divider,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: color.ink,
  },
  notes: { minHeight: 76, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, justifyContent: 'center', borderWidth: 1.2, borderColor: color.divider, borderRadius: 999, paddingHorizontal: 12, backgroundColor: color.surface },
  chipSelected: { backgroundColor: color.charcoal, borderColor: color.charcoal },
  chipText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  chipTextSelected: { color: color.onCharcoal, fontWeight: '700' },
  pressed: { opacity: 0.72 },
});
