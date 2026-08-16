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
  const { lang, ingredients, ingredientById, addBatch, recordPantryInput } = useAppState();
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
        raw: query || drafts.map((draft) => ingredientById.get(draft.ingredientId)?.names[lang].one ?? draft.ingredientId).join(', '),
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
      unit: lang === 'de' ? 'Stück' : 'pcs',
      confidence: 'exact',
    }, ingredient, drafts.length);
    setDrafts((current) => [...current, draft]);
    setRemainingAmbiguous((current) => current.filter((index) => index !== ambiguousIndex));
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry/add')}>
          <ArrowBack size={25} />
        </Pressable>
        <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>{lang === 'de' ? 'Prüfen' : 'Review'}</Text></View>
      </View>

      <Text style={styles.title}>{lang === 'de' ? 'Passt das so?' : 'Does this look right?'}</Text>
      <Text style={styles.subtitle}>{lang === 'de' ? 'Nichts wird gespeichert, bevor du unten bestätigst.' : 'Nothing is saved until you confirm below.'}</Text>

      <View style={styles.queryCard}>
        <Text style={styles.queryLabel}>{lang === 'de' ? 'Deine Eingabe' : 'Your input'}</Text>
        <Text style={styles.queryText}>„{query || (lang === 'de' ? 'Manuell ausgewählte Zutaten' : 'Manually selected ingredients')}“</Text>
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
              lang={lang}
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
            <Text style={styles.noticeTitle}>„{item.raw}“ {lang === 'de' ? 'ist mehrdeutig' : 'is ambiguous'}</Text>
            <Text style={styles.noticeText}>{lang === 'de' ? 'Welche Zutat meinst du?' : 'Which ingredient did you mean?'}</Text>
            <View style={styles.candidateRow}>
              {item.candidates.map((candidateId) => {
                const candidate = ingredientById.get(candidateId);
                if (!candidate) return null;
                return (
                  <FutterButton
                    key={candidateId}
                    small
                    variant="outline"
                    label={candidate.names[lang].one}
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
          <Text style={styles.noticeTitle}>{lang === 'de' ? 'Nicht erkannt' : 'Not recognized'}</Text>
          <Text style={styles.noticeText}>{parsed.unknown.map((term) => `„${term}“`).join(', ')}</Text>
          <Text style={styles.unknownHint}>{lang === 'de' ? 'Diese Begriffe werden nicht hinzugefügt. Nutze auf der vorherigen Seite die lokale KI, wenn sie nicht im Katalog stehen.' : 'These terms are not added. Use local AI on the previous screen if they are not in the catalog.'}</Text>
          <FutterButton
            variant="outline"
            label={lang === 'de' ? 'Aus Zutatenliste wählen' : 'Choose from ingredient list'}
            icon={<Plus size={19} />}
            onPress={() => router.push('/pantry/select')}
          />
        </View>
      ) : null}

      {!drafts.length && !remainingAmbiguous.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{lang === 'de' ? 'Noch keine Zutat zum Hinzufügen' : 'Nothing to add yet'}</Text>
          <Text style={styles.noticeText}>{lang === 'de' ? 'Geh zurück und gib zum Beispiel „2 Karotten, Milch 1 Liter“ ein.' : 'Go back and try something like “2 carrots, milk 1 liter”.'}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <FutterButton variant="outline" label={lang === 'de' ? 'Zurück bearbeiten' : 'Edit input'} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry/add')} />
        <FutterButton
          label={saving ? (lang === 'de' ? 'Wird gespeichert …' : 'Saving …') : (lang === 'de' ? `${drafts.length} ${drafts.length === 1 ? 'Zutat' : 'Zutaten'} hinzufügen` : `Add ${drafts.length} ${drafts.length === 1 ? 'ingredient' : 'ingredients'}`)}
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
