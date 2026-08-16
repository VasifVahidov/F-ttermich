import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { FutterButton } from '@/components/FutterButton';
import { PantryDraftCard } from '@/components/PantryDraftCard';
import { createPantryBatchDraft, pantryBatchFromDraft, type PantryBatchDraft } from '@/domain/pantry/batchDraft';
import { parsePantryIntake } from '@/domain/pantry/intake';
import type { BatchSource, PantryIntakeSource } from '@/domain/types';
import { useAppState } from '@/state/AppState';
import { ArrowBack, Check, Plus } from '@/illustrations/icons';
import { color, type } from '@/design/tokens';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function PantryReviewScreen() {
  const params = useLocalSearchParams<{ q?: string; source?: string }>();
  const query = Array.isArray(params.q) ? params.q[0] : params.q ?? '';
  const source = normalizeSource(Array.isArray(params.source) ? params.source[0] : params.source);
  const { ingredients, ingredientById, addBatch, recordPantryInput } = useAppState();
  const parsed = useMemo(() => parsePantryIntake(query, ingredients), [query, ingredients]);
  const [drafts, setDrafts] = useState<PantryBatchDraft[]>([]);
  const [remainingAmbiguous, setRemainingAmbiguous] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!ingredients.length) return;
    const today = new Date().toISOString().slice(0, 10);
    setDrafts(parsed.items.flatMap((item, index) => {
      const ingredient = ingredientById.get(item.ingredientId);
      return ingredient ? [createPantryBatchDraft(item, ingredient, index, today)] : [];
    }));
    setRemainingAmbiguous(parsed.ambiguous.map((_, index) => index));
  }, [query, ingredients, parsed.items, parsed.ambiguous, ingredientById]);

  const confirm = async () => {
    if (!drafts.length || saving) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const batchSource = batchSourceFor(source);
      for (let index = 0; index < drafts.length; index += 1) {
        await addBatch(pantryBatchFromDraft(drafts[index], batchSource, now, `${index}-${Math.random().toString(36).slice(2, 8)}`));
      }
      await recordPantryInput({
        id: `intake-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        raw: query || drafts.map((draft) => ingredientById.get(draft.ingredientId)?.names.de.one ?? draft.ingredientId).join(', '),
        createdAt: now,
        ingredientIds: drafts.map((draft) => draft.ingredientId),
        source,
      });
      router.replace('/pantry');
    } finally {
      setSaving(false);
    }
  };

  const resolveAmbiguous = (ambiguousIndex: number, ingredientId: string) => {
    const ingredient = ingredientById.get(ingredientId);
    const ambiguous = parsed.ambiguous[ambiguousIndex];
    if (!ingredient || !ambiguous) return;
    const draft = createPantryBatchDraft({
      ingredientId,
      raw: ambiguous.raw,
      quantity: 1,
      unit: 'Stück',
      confidence: 'exact',
    }, ingredient, drafts.length);
    setDrafts((current) => [...current, draft]);
    setRemainingAmbiguous((current) => current.filter((index) => index !== ambiguousIndex));
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={25} />
        </Pressable>
        <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>Prüfen</Text></View>
      </View>

      <Text style={styles.title}>Passt das so?</Text>
      <Text style={styles.subtitle}>Nichts wird gespeichert, bevor du unten bestätigst.</Text>

      <View style={styles.queryCard}>
        <Text style={styles.queryLabel}>Deine Eingabe</Text>
        <Text style={styles.queryText}>„{query || 'Manuell ausgewählte Zutaten'}“</Text>
      </View>

      <View style={styles.list}>
        {drafts.map((draft, index) => {
          const ingredient = ingredientById.get(draft.ingredientId);
          if (!ingredient) return null;
          return (
            <PantryDraftCard
              key={draft.key}
              draft={draft}
              ingredient={ingredient}
              onChange={(next) => setDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? next : item))}
              onRemove={() => setDrafts((current) => current.filter((_, itemIndex) => itemIndex !== index))}
            />
          );
        })}
      </View>

      {remainingAmbiguous.map((ambiguousIndex) => {
        const item = parsed.ambiguous[ambiguousIndex];
        if (!item) return null;
        return (
          <View key={`${item.raw}-${ambiguousIndex}`} style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>„{item.raw}“ ist mehrdeutig</Text>
            <Text style={styles.noticeText}>Welche Zutat meinst du?</Text>
            <View style={styles.candidateRow}>
              {item.candidates.map((candidateId) => {
                const candidate = ingredientById.get(candidateId);
                if (!candidate) return null;
                return (
                  <FutterButton
                    key={candidateId}
                    small
                    variant="outline"
                    label={candidate.names.de.one}
                    onPress={() => resolveAmbiguous(ambiguousIndex, candidateId)}
                  />
                );
              })}
            </View>
          </View>
        );
      })}

      {parsed.unknown.length ? (
        <View style={styles.unknownCard}>
          <Text style={styles.noticeTitle}>Nicht erkannt</Text>
          <Text style={styles.noticeText}>{parsed.unknown.map((term) => `„${term}“`).join(', ')}</Text>
          <Text style={styles.unknownHint}>Diese Begriffe werden nicht hinzugefügt. Du kannst sie über die Zutatenliste auswählen.</Text>
          <FutterButton
            variant="outline"
            label="Aus Zutatenliste wählen"
            icon={<Plus size={19} />}
            onPress={() => router.push('/pantry/select')}
          />
        </View>
      ) : null}

      {!drafts.length && !remainingAmbiguous.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Noch keine Zutat zum Hinzufügen</Text>
          <Text style={styles.noticeText}>Geh zurück und gib zum Beispiel „2 Karotten, Milch 1 Liter“ ein.</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <FutterButton variant="outline" label="Zurück bearbeiten" onPress={() => router.back()} />
        <FutterButton
          label={saving ? 'Wird gespeichert …' : `${drafts.length} ${drafts.length === 1 ? 'Zutat' : 'Zutaten'} hinzufügen`}
          icon={<Check size={21} stroke={color.onCharcoal} />}
          disabled={!drafts.length || saving}
          onPress={() => void confirm()}
        />
      </View>
    </AppBackground>
  );
}

function normalizeSource(raw?: string): PantryIntakeSource {
  if (raw === 'selected' || raw === 'manual' || raw === 'scanned' || raw === 'photographed') return raw;
  return 'typed';
}

function batchSourceFor(source: PantryIntakeSource): BatchSource {
  if (source === 'scanned') return 'scanned';
  if (source === 'photographed') return 'photographed';
  if (source === 'manual' || source === 'selected') return 'manual';
  return 'typed';
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  stepBadge: { borderWidth: 1.3, borderColor: color.ink, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: color.surface },
  stepBadgeText: { ...type.body, fontFamily: handFont, fontSize: 14, fontWeight: '700' },
  title: { ...type.title, fontFamily: handFont, fontSize: 36, lineHeight: 42, marginTop: 18 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 5 },
  queryCard: { marginTop: 16, borderLeftWidth: 4, borderLeftColor: color.ink, backgroundColor: color.surface, borderRadius: 14, padding: 14 },
  queryLabel: { ...type.muted, fontFamily: handFont, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.7 },
  queryText: { ...type.bodyBig, fontFamily: handFont, fontSize: 18, lineHeight: 25, marginTop: 4 },
  list: { marginTop: 16, gap: 14 },
  noticeCard: { marginTop: 14, borderWidth: 1.4, borderColor: color.warnInk, borderRadius: 16, backgroundColor: color.warnBg, padding: 15, gap: 9 },
  unknownCard: { marginTop: 14, borderWidth: 1.4, borderColor: color.divider, borderRadius: 16, backgroundColor: color.surface, padding: 15, gap: 9 },
  noticeTitle: { ...type.title, fontFamily: handFont, fontSize: 20, lineHeight: 25 },
  noticeText: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23 },
  unknownHint: { ...type.muted, fontFamily: handFont, fontSize: 14, lineHeight: 20 },
  candidateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emptyCard: { marginTop: 16, borderWidth: 1.4, borderColor: color.divider, borderStyle: 'dashed', borderRadius: 16, padding: 18, backgroundColor: color.surface },
  emptyTitle: { ...type.title, fontFamily: handFont, fontSize: 21, marginBottom: 6 },
  actions: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10 },
  pressed: { opacity: 0.72 },
});
