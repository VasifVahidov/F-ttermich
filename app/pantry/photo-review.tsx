import { useState, type ReactNode } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { stringsFor } from '@/i18n';
import { ArrowBack, Check, Chevron, Plus } from '@/illustrations/icons';
import { BasketIcon, ChefHatIcon, DownloadIcon, HomeIcon, LeafIcon, MoreIcon, PencilIcon } from '@/illustrations/HomeArt';
import {
  AlternativeIngredient,
  CalendarIcon,
  CategoryTagIcon,
  RecognitionHero,
  SunglassesOnion,
} from '@/illustrations/PhotoReviewArt';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

type Candidate = {
  key: string;
  title: string;
  confidence?: number;
  kind?: 'shallot' | 'garlic' | 'spring-onion' | 'turnip';
  ingredientId?: string;
};

const candidates: Candidate[] = [
  { key: 'shallot', title: 'Schalotte', confidence: 42, kind: 'shallot' },
  { key: 'garlic', title: 'Knoblauch', confidence: 12, kind: 'garlic', ingredientId: 'garlic' },
  { key: 'spring-onion', title: 'Frühlingszwiebel', confidence: 7, kind: 'spring-onion', ingredientId: 'spring-onion' },
  { key: 'turnip', title: 'Kugelrübe', confidence: 3, kind: 'turnip' },
  { key: 'other', title: 'Etwas anderes' },
];

export default function PhotoReviewScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const mobile = width < 600;
  const { lang, pantry, addBatch } = useAppState();
  const s = stringsFor(lang);
  const [quantity, setQuantity] = useState(3);
  const [selectedId, setSelectedId] = useState('onion');
  const selectedName = selectedId === 'garlic' ? 'Knoblauch' : selectedId === 'spring-onion' ? 'Frühlingszwiebel' : 'Zwiebeln';
  const confidence = selectedId === 'onion' ? 98 : selectedId === 'garlic' ? 12 : 7;

  const confirm = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const bestBefore = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    await addBatch({
      id: `${selectedId}-${Date.now()}`,
      ingredientId: selectedId,
      quantity,
      unit: 'Stück',
      purchaseDate: today,
      bestBeforeDate: bestBefore,
      location: 'pantry',
      source: 'photographed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    router.replace('/pantry');
  };

  return (
    <AppBackground>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.darkSquare, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={26} stroke={color.onCharcoal} />
        </Pressable>
        <Pressable style={({ pressed }) => [styles.lightSquare, pressed && styles.pressed]}>
          <MoreIcon size={24} />
        </Pressable>
      </View>

      <View style={[styles.heroRow, !wide && styles.heroStack, mobile && styles.heroPhone]}>
        <View style={styles.heroCopy}>
          <Text style={[styles.title, mobile && styles.pageTitleMobile]}>Foto erkannt!</Text>
          <Text style={styles.subtitle}>Wir haben das hier gefunden.</Text>
          <Text style={styles.subtitle}>Stimmt das?</Text>
        </View>
        <View style={styles.heroArt}><RecognitionHero width={mobile ? 145 : wide ? 410 : Math.min(330, width - 32)} /></View>
      </View>

      <View style={[styles.resultCard, !wide && styles.resultCardStack]}>
        <View style={[styles.photoWrap, !wide && styles.photoWrapCompact]}>
          <Image source={require('../../assets/onion-detected.png')} style={styles.photo} resizeMode="cover" />
        </View>
        <View style={styles.resultInfo}>
          <View style={styles.resultTitleRow}>
            <Text style={styles.resultTitle}>{selectedName}</Text>
            <PencilIcon size={30} />
          </View>
          <Text style={styles.confidenceText}>Wahrscheinlichkeit: {confidence}%</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${confidence}%` }]} />
          </View>

          <View style={styles.detailRows}>
            <DetailRow icon={<CategoryTagIcon size={26} />} text="Gemüse" />
            <DetailRow icon={<CalendarIcon size={26} />} text="Haltbar: ca. 2 Wochen" />
          </View>

          <Text style={styles.amountLabel}>Menge</Text>
          <View style={styles.amountRow}>
            <Pressable style={({ pressed }) => [styles.amountButton, pressed && styles.pressed]} onPress={() => setQuantity((q) => Math.max(1, q - 1))}>
              <Text style={styles.amountButtonText}>−</Text>
            </Pressable>
            <View style={styles.amountValueBox}><Text style={styles.amountValue}>{quantity}</Text></View>
            <Pressable style={({ pressed }) => [styles.amountButton, pressed && styles.pressed]} onPress={() => setQuantity((q) => q + 1)}>
              <Text style={styles.amountButtonText}>＋</Text>
            </Pressable>
            <Text style={styles.amountUnit}>Stück</Text>
          </View>
        </View>
      </View>

      <Text style={styles.alsoTitle}>Das passt auch (falls falsch erkannt):</Text>
      <View style={styles.candidatesRow}>
        {candidates.map((candidate) => (
          <Pressable
            key={candidate.key}
            style={({ pressed }) => [styles.candidateCard, selectedId === candidate.ingredientId && styles.candidateSelected, pressed && styles.pressed]}
            onPress={() => {
              if (candidate.ingredientId) setSelectedId(candidate.ingredientId);
              else router.push('/pantry/add');
            }}
          >
            <View style={styles.candidateArt}>
              {candidate.kind ? <AlternativeIngredient kind={candidate.kind} size={88} /> : <Text style={styles.moreDots}>•••</Text>}
            </View>
            <Text style={styles.candidateTitle}>{candidate.title}</Text>
            {candidate.confidence != null ? <Text style={styles.candidatePct}>{candidate.confidence}%</Text> : null}
          </Pressable>
        ))}
      </View>

      <View style={[styles.tipStorageCard, !wide && styles.tipStorageStack]}>
        <View style={styles.tipCol}>
          <Text style={styles.lightBulb}>💡</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipHeading}>Hinweis</Text>
            <Text style={styles.tipText}>Je frischer die Zwiebeln, desto länger bleiben sie gut.</Text>
          </View>
        </View>
        <View style={styles.verticalDash} />
        <View style={styles.storageCol}>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipHeading}>Lagerungstipps</Text>
            <Text style={styles.storageLine}>• Kühl, trocken und dunkel lagern</Text>
            <Text style={styles.storageLine}>• Nicht im Kühlschrank</Text>
            <Text style={styles.storageLine}>• Nicht neben Kartoffeln</Text>
          </View>
          {!mobile ? <SunglassesOnion width={130} /> : null}
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.darkPressed]} onPress={() => void confirm()}>
        <Check size={26} stroke={color.onCharcoal} />
        <Text style={styles.primaryButtonText}>Richtig, hinzufügen</Text>
      </Pressable>

      <Pressable style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]} onPress={() => router.push('/pantry/add')}>
        <PencilIcon size={28} />
        <Text style={styles.secondaryButtonText}>Falsch erkannt, manuell auswählen</Text>
      </Pressable>

      <View style={[styles.pantryStatus, !wide && styles.pantryStatusStack]}>
        <View>
          <Text style={styles.pantryStatusTitle}>{pantry.length} Zutaten in deinem Vorrat</Text>
          <Text style={styles.pantryStatusSub}>Zuletzt aktualisiert: Heute, {currentTime()}</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.pantryButton, pressed && styles.pressed]} onPress={() => router.replace('/pantry')}>
          <Text style={styles.pantryButtonText}>Zum Vorrat</Text>
          <Chevron size={20} />
        </Pressable>
      </View>

      <AppBottomNav active="pantry" />
    </AppBackground>
  );
}

function DetailRow({ icon, text }: { icon: ReactNode; text: string }) {
  return <View style={styles.detailRow}>{icon}<Text style={styles.detailText}>{text}</Text></View>;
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

function currentTime() {
  return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' }).format(new Date());
}

const styles = StyleSheet.create({
  pageTitleMobile: { fontSize: 30, lineHeight: 35 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  photoWrapCompact: { width: '100%', minHeight: 240, aspectRatio: 1.2 },
  bottomNavMobile: { paddingHorizontal: 2 },
  darkSquare: { width: 52, height: 52, borderRadius: 18, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  lightSquare: { width: 52, height: 52, borderRadius: 18, borderWidth: 1.8, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },

  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, marginTop: -10 },
  heroStack: { flexDirection: 'column', marginTop: 12 },
  heroPhone: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  heroCopy: { flex: 1, paddingTop: 20 },
  heroArt: { alignItems: 'flex-end' },
  title: { ...type.title, fontSize: 42, lineHeight: 48, fontFamily: handFont },
  subtitle: { ...type.bodyBig, fontSize: 20, lineHeight: 28, fontFamily: handFont, marginTop: 5 },

  resultCard: { borderWidth: 1.8, borderColor: color.ink, borderRadius: 26, backgroundColor: color.surface, padding: 20, flexDirection: 'row', gap: 26, alignItems: 'stretch' },
  resultCardStack: { flexDirection: 'column' },
  photoWrap: { width: 360, minHeight: 300, borderRadius: 18, overflow: 'hidden', backgroundColor: color.paper },
  photo: { width: '100%', height: '100%', minHeight: 240 },
  resultInfo: { flex: 1, paddingVertical: 6 },
  resultTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  resultTitle: { ...type.title, fontSize: 32, lineHeight: 38, fontFamily: handFont },
  confidenceText: { ...type.bodyBig, fontSize: 18, lineHeight: 26, fontFamily: handFont, marginTop: 12 },
  progressTrack: { height: 16, borderWidth: 1.8, borderColor: color.ink, borderRadius: 999, overflow: 'hidden', marginTop: 12, backgroundColor: color.surface },
  progressFill: { height: '100%', backgroundColor: color.ink },
  detailRows: { marginTop: 20, gap: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailText: { ...type.bodyBig, fontSize: 17, lineHeight: 24, fontFamily: handFont },
  amountLabel: { ...type.bodyBig, fontSize: 17, fontWeight: '700', fontFamily: handFont, marginTop: 20, marginBottom: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  amountButton: { width: 54, height: 52, borderWidth: 1.8, borderColor: color.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  amountValueBox: { width: 86, height: 52, borderTopWidth: 1.8, borderBottomWidth: 1.8, borderColor: color.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  amountButtonText: { fontSize: 28, lineHeight: 32, color: color.ink, fontFamily: handFont },
  amountValue: { ...type.title, fontSize: 26, fontFamily: handFont },
  amountUnit: { ...type.bodyBig, fontSize: 17, fontFamily: handFont, marginLeft: 22 },

  alsoTitle: { ...type.title, fontSize: 23, lineHeight: 29, fontFamily: handFont, marginTop: 20, marginBottom: 12 },
  candidatesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  candidateCard: { flexGrow: 1, flexBasis: 135, maxWidth: 190, minHeight: 190, borderWidth: 1.8, borderColor: color.ink, borderRadius: 22, backgroundColor: color.surface, padding: 14, alignItems: 'center', justifyContent: 'space-between' },
  candidateSelected: { borderWidth: 3 },
  candidateArt: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  candidateTitle: { ...type.title, fontSize: 18, lineHeight: 24, textAlign: 'center', fontFamily: handFont },
  candidatePct: { ...type.bodyBig, fontSize: 18, lineHeight: 22, fontFamily: handFont, marginTop: 8 },
  moreDots: { fontSize: 26, letterSpacing: 8, color: color.ink },

  tipStorageCard: { marginTop: 22, borderWidth: 1.8, borderColor: color.ink, borderRadius: 24, backgroundColor: color.surface, padding: 20, flexDirection: 'row', gap: 22, alignItems: 'stretch' },
  tipStorageStack: { flexDirection: 'column' },
  tipCol: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  storageCol: { flex: 1.4, flexDirection: 'row', alignItems: 'center', gap: 16 },
  verticalDash: { width: 1, borderLeftWidth: 1.5, borderColor: color.divider, borderStyle: 'dashed' },
  lightBulb: { fontSize: 28 },
  tipHeading: { ...type.title, fontSize: 22, lineHeight: 27, fontFamily: handFont },
  tipText: { ...type.bodyBig, fontSize: 18, lineHeight: 25, fontFamily: handFont, marginTop: 8 },
  storageLine: { ...type.bodyBig, fontSize: 18, lineHeight: 26, fontFamily: handFont, marginTop: 5 },

  primaryButton: { marginTop: 22, minHeight: 56, borderRadius: 18, backgroundColor: color.charcoal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  primaryButtonText: { color: color.onCharcoal, fontSize: 23, fontWeight: '700', fontFamily: handFont },
  secondaryButton: { marginTop: 14, minHeight: 54, borderWidth: 1.8, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  secondaryButtonText: { ...type.title, fontSize: 20, fontFamily: handFont },

  pantryStatus: { marginTop: 22, borderWidth: 1.8, borderColor: color.divider, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  pantryStatusStack: { flexDirection: 'column', alignItems: 'stretch' },
  pantryStatusTitle: { ...type.title, fontSize: 20, lineHeight: 26, fontFamily: handFont },
  pantryStatusSub: { ...type.bodyBig, fontSize: 16, lineHeight: 22, fontFamily: handFont, marginTop: 4 },
  pantryButton: { minHeight: 52, minWidth: 0, borderWidth: 1.8, borderColor: color.ink, borderRadius: 16, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18 },
  pantryButtonText: { ...type.bodyBig, fontSize: 18, fontFamily: handFont },

  bottomNav: { marginTop: 20, borderWidth: 1.8, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, paddingVertical: 12, paddingHorizontal: 10, flexDirection: 'row', justifyContent: 'space-between' },
  bottomItem: { flex: 1, alignItems: 'center', gap: 4 },
  bottomIcon: { minHeight: 32, justifyContent: 'center' },
  bottomLabel: { ...type.body, fontFamily: handFont, fontSize: 12, textAlign: 'center' },
  bottomLabelActive: { fontWeight: '700' },
  bottomUnderline: { marginTop: 3, height: 3, width: 48, borderRadius: 4, backgroundColor: color.ink },
  bottomUnderlineSpacer: { marginTop: 3, height: 3, width: 48 },
  pressed: { opacity: 0.84 },
  darkPressed: { opacity: 0.9 },
});
