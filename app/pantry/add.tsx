import { useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Chevron } from '@/illustrations/icons';
import { CameraIcon, ScanIcon } from '@/illustrations/HomeArt';
import { ManualPadArt, VegBasketArt } from '@/illustrations/PantryArt';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

export default function AddIngredientScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState('');
  const { lang } = useAppState();

  const t = lang === 'de' ? {
    title: 'Zum Vorrat hinzufügen',
    subtitle: 'Mehrere Lebensmittel in einem Schritt.',
    placeholder: 'z. B. 2 Eier, 500 g Reis, Hähnchen, Brokkoli',
    review: 'Prüfen',
    photo: 'Vorrat fotografieren',
    photoHint: 'Mehrere Lebensmittel auf einmal erkennen',
    barcode: 'Barcode scannen',
    barcodeHint: 'Ein verpacktes Produkt hinzufügen',
    more: 'Weitere Möglichkeiten',
    list: 'Aus Liste wählen',
    manual: 'Details manuell eintragen',
    local: 'Erkennung bleibt auf deinem Gerät.',
  } : {
    title: 'Add to pantry',
    subtitle: 'Add several foods in one step.',
    placeholder: 'e.g. 2 eggs, 500 g rice, chicken, broccoli',
    review: 'Review',
    photo: 'Photograph pantry',
    photoHint: 'Recognize several foods at once',
    barcode: 'Scan barcode',
    barcodeHint: 'Add one packaged product',
    more: 'More ways to add',
    list: 'Choose from list',
    manual: 'Enter details manually',
    local: 'Recognition stays on your device.',
  };

  const openReview = () => {
    const trimmed = query.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    router.push({ pathname: '/pantry/review', params: { q: trimmed, source: 'typed' } });
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable accessibilityLabel={lang === 'de' ? 'Zurück' : 'Back'} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry')}>
          <ArrowBack size={23} />
        </Pressable>
        <Text style={styles.localNote}>{t.local}</Text>
      </View>

      <View style={styles.heading}>
        <Text style={[styles.title, phone && styles.titlePhone]}>{t.title}</Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>
      </View>

      <View style={styles.inputCard}>
        <TextInput
          inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          placeholder={t.placeholder}
          placeholderTextColor={color.muted}
          multiline
          blurOnSubmit
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.review}
          disabled={!query.trim()}
          onPress={openReview}
          style={({ pressed }) => [styles.reviewButton, !query.trim() && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.reviewText}>{t.review}</Text>
          <Chevron size={19} stroke={color.onCharcoal} />
        </Pressable>
      </View>

      <View style={[styles.primaryGrid, phone && styles.primaryGridPhone]}>
        <PrimaryAction
          icon={<CameraIcon size={42} />}
          title={t.photo}
          hint={t.photoHint}
          onPress={() => router.push('/pantry/photo-scan')}
        />
        <PrimaryAction
          icon={<ScanIcon size={42} />}
          title={t.barcode}
          hint={t.barcodeHint}
          onPress={() => router.push('/pantry/scan')}
        />
      </View>

      <Text style={styles.moreTitle}>{t.more}</Text>
      <View style={styles.secondaryCard}>
        <SecondaryAction icon={<VegBasketArt width={42} />} label={t.list} onPress={() => router.push('/pantry/select')} />
        <View style={styles.divider} />
        <SecondaryAction icon={<ManualPadArt width={40} />} label={t.manual} onPress={() => router.push('/pantry/manual')} />
      </View>
    </AppBackground>
  );
}

function PrimaryAction({ icon, title, hint, onPress }: { icon: ReactNode; title: string; hint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}>
      <View style={styles.primaryIcon}>{icon}</View>
      <View style={styles.primaryCopy}>
        <Text style={styles.primaryTitle}>{title}</Text>
        <Text style={styles.primaryHint}>{hint}</Text>
      </View>
      <Chevron size={20} />
    </Pressable>
  );
}

function SecondaryAction({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryRow, pressed && styles.pressed]}>
      <View style={styles.secondaryIcon}>{icon}</View>
      <Text style={styles.secondaryLabel}>{label}</Text>
      <Chevron size={19} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backButton: { width: 44, height: 44, borderWidth: 1.4, borderColor: color.ink, borderRadius: 14, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  localNote: { ...type.muted, flex: 1, textAlign: 'right', fontFamily: handFont, fontSize: 12.5 },
  heading: { marginTop: 24, marginBottom: 16 },
  title: { ...type.title, fontFamily: handFont, fontSize: 38, lineHeight: 43 },
  titlePhone: { fontSize: 32, lineHeight: 37 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 22, marginTop: 5 },
  inputCard: { borderWidth: 1.6, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 12 },
  input: { minHeight: 104, maxHeight: 180, color: color.ink, fontFamily: handFont, fontSize: 17, lineHeight: 23, textAlignVertical: 'top', paddingHorizontal: 3, paddingVertical: 3 },
  reviewButton: { alignSelf: 'flex-end', minHeight: 44, marginTop: 8, borderRadius: 13, backgroundColor: color.charcoal, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  reviewText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 15.5, fontWeight: '700' },
  primaryGrid: { marginTop: 14, flexDirection: 'row', gap: 10 },
  primaryGridPhone: { flexDirection: 'column' },
  primaryAction: { flex: 1, minHeight: 92, borderWidth: 1.4, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11 },
  primaryIcon: { width: 52, alignItems: 'center', justifyContent: 'center' },
  primaryCopy: { flex: 1, minWidth: 0 },
  primaryTitle: { color: color.ink, fontFamily: handFont, fontSize: 17, lineHeight: 21, fontWeight: '700' },
  primaryHint: { color: color.muted, fontFamily: handFont, fontSize: 12.5, lineHeight: 17, marginTop: 3 },
  moreTitle: { color: color.muted, fontFamily: handFont, fontSize: 13, fontWeight: '700', marginTop: 22, marginBottom: 7 },
  secondaryCard: { borderWidth: 1.2, borderColor: color.divider, borderRadius: 17, backgroundColor: color.surface, overflow: 'hidden' },
  secondaryRow: { minHeight: 62, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  secondaryIcon: { width: 44, alignItems: 'center' },
  secondaryLabel: { flex: 1, minWidth: 0, color: color.ink, fontFamily: handFont, fontSize: 15.5, fontWeight: '600' },
  divider: { height: 1, backgroundColor: color.divider, marginLeft: 67 },
  disabled: { opacity: 0.38 },
  pressed: { opacity: 0.72 },
});
