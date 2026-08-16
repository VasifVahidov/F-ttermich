import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { useAppState } from '@/state/AppState';
import { color } from '@/design/tokens';
import { expiryInfo } from '@/domain/expiry/expiry';
import { createPantryBatchDraft, pantryBatchFromDraft } from '@/domain/pantry/batchDraft';
import { parsePantryIntake } from '@/domain/pantry/intake';
import { understandPantryInput } from '@/ai/IngredientUnderstanding';
import type { ExpiryInfo, Ingredient, IngredientCategory, PantryBatch } from '@/domain/types';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { MoreIcon } from '@/illustrations/HomeArt';
import { Check, Chevron, Plus } from '@/illustrations/icons';
import { MagnifierPotato, PantryHero, WorriedOnionMini } from '@/illustrations/PantryArt';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

type FilterKey = 'all' | 'vegetable' | 'fruit' | 'grain' | 'dairy' | 'other';
type RowItem = { batch: PantryBatch; ingredient: Ingredient; info: ExpiryInfo };

type AddedNotice = {
  count: number;
  needsDetails: number;
};

export default function PantryScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const inputRef = useRef<TextInput>(null);
  const { lang, pantry, ingredients, ingredientById, addBatch, recordPantryInput } = useAppState();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showAllStable, setShowAllStable] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiDraft, setAiDraft] = useState<ReturnType<typeof parsePantryIntake> | null>(null);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [addedNotice, setAddedNotice] = useState<AddedNotice | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  const deterministicDraft = useMemo(() => parsePantryIntake(query, ingredients), [query, ingredients]);
  const parsedQuickAdd = aiDraft?.raw === query.trim() ? aiDraft : deterministicDraft;

  const rows = useMemo<RowItem[]>(() => pantry.map((batch) => {
    const ingredient = batch.customIngredient ?? ingredientById.get(batch.ingredientId);
    return ingredient ? { batch, ingredient, info: expiryInfo(batch, ingredient, todayIso) } : null;
  }).filter(Boolean) as RowItem[], [pantry, ingredientById, todayIso]);

  const groups: Array<{ key: FilterKey; label: string; categories?: IngredientCategory[] }> = [
    { key: 'all', label: lang === 'de' ? 'Alle' : 'All' },
    { key: 'vegetable', label: lang === 'de' ? 'Gemüse' : 'Vegetables', categories: ['vegetable', 'herb'] },
    { key: 'fruit', label: lang === 'de' ? 'Obst' : 'Fruit', categories: ['fruit'] },
    { key: 'grain', label: lang === 'de' ? 'Getreide' : 'Grains', categories: ['grain'] },
    { key: 'dairy', label: lang === 'de' ? 'Milchprodukte' : 'Dairy', categories: ['dairy'] },
    { key: 'other', label: lang === 'de' ? 'Sonstiges' : 'Other', categories: ['protein', 'canned', 'oil', 'sauce', 'spice', 'baking', 'other'] },
  ];

  const chips = groups.map((group) => ({
    ...group,
    count: rows.filter((row) => group.key === 'all' || group.categories?.includes(row.ingredient.category)).length,
  }));
  const filtered = rows.filter((row) => matchesFilter(row.ingredient.category, filter));
  const expiring = filtered.filter((row) => ['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).sort((a, b) => urgencySort(a.info, b.info));
  const stable = filtered.filter((row) => !['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).sort((a, b) => urgencySort(a.info, b.info));
  const stableVisible = showAllStable ? stable : stable.slice(0, phone ? 6 : 8);
  const hiddenStableCount = Math.max(0, stable.length - stableVisible.length);
  const expiringSoonCount = rows.filter((row) => ['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).length;

  const openComposer = () => {
    setComposerOpen(true);
    setAddedNotice(null);
    setAiMessage(null);
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  const closeComposer = () => {
    Keyboard.dismiss();
    setComposerOpen(false);
    setQuery('');
    setAiDraft(null);
    setAiMessage(null);
  };

  const analyzeWithLocalAI = async () => {
    if (!query.trim() || aiAnalyzing) return;
    Keyboard.dismiss();
    setAiAnalyzing(true);
    setAiMessage(null);
    try {
      const result = await understandPantryInput(query.trim(), ingredients, lang);
      setAiDraft(result.draft);
      if (result.usedAI) {
        setAiMessage(lang === 'de' ? `${result.modelLabel ?? 'Lokale KI'} hat die Eingabe verstanden.` : `${result.modelLabel ?? 'Local AI'} understood the input.`);
      } else if (result.draft.unknown.length || result.draft.ambiguous.length) {
        setAiMessage(lang === 'de' ? 'Kein lokales KI-Modell verfügbar. Installiere eins unter Downloads.' : 'No local AI model is available. Install one in Downloads.');
      }
    } catch (error) {
      setAiMessage(lang === 'de' ? 'Lokale KI konnte die Eingabe nicht verarbeiten.' : 'Local AI could not process the input.');
      console.warn('[FütterMich AI] pantry understanding failed', error);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const addRecognized = async () => {
    if (!parsedQuickAdd.items.length || saving) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      let needsDetails = 0;
      for (let index = 0; index < parsedQuickAdd.items.length; index += 1) {
        const item = parsedQuickAdd.items[index];
        const ingredient = item.customIngredient ?? ingredientById.get(item.ingredientId);
        if (!ingredient) continue;
        const draft = createPantryBatchDraft(item, ingredient, index, todayIso);
        if (item.quantity == null || !item.unit) needsDetails += 1;
        await addBatch(pantryBatchFromDraft(draft, 'typed', now, `quick-${index}-${Math.random().toString(36).slice(2, 8)}`));
      }
      await recordPantryInput({
        id: `intake-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        raw: query.trim(),
        createdAt: now,
        ingredientIds: parsedQuickAdd.items.map((item) => item.ingredientId),
        source: 'typed',
      });
      setAddedNotice({ count: parsedQuickAdd.items.length, needsDetails });
      setQuery('');
      setAiDraft(null);
      setAiMessage(null);
      setComposerOpen(false);
      Keyboard.dismiss();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={[styles.header, phone && styles.headerPhone]}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>{lang === 'de' ? 'Vorrat' : 'Pantry'}</Text>
          <Text style={[styles.subtitle, phone && styles.subtitlePhone]}>{rows.length} {lang === 'de' ? 'Zutaten' : 'items'} · {expiringSoonCount} {lang === 'de' ? 'bald verbrauchen' : 'use soon'}</Text>
        </View>
        {!phone ? <PantryHero width={118} /> : null}
        <View style={styles.headerActions}>
          <Pressable onPress={openComposer} style={({ pressed }) => [styles.addTopButton, pressed && styles.pressed]}>
            <Plus size={20} stroke={color.onCharcoal} />
            <Text style={styles.addTopText}>{lang === 'de' ? 'Hinzufügen' : 'Add'}</Text>
          </Pressable>
          <IconButton icon={<MoreIcon size={22} />} onPress={() => router.push('/settings')} />
        </View>
      </View>

      {composerOpen ? (
        <View style={styles.composerCard}>
          <View style={styles.composerHead}>
            <View style={styles.composerHeadCopy}>
              <Text style={styles.composerTitle}>{lang === 'de' ? 'Mehrere auf einmal' : 'Add several at once'}</Text>
              <Text style={styles.composerSub}>{lang === 'de' ? 'Schreib einfach alles, was du hast. Kommas oder neue Zeilen reichen.' : 'Type everything you have. Commas or new lines are enough.'}</Text>
            </View>
            <Pressable accessibilityLabel={lang === 'de' ? 'Eingabe schließen' : 'Close input'} onPress={closeComposer} style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>
          </View>

          <TextInput
            inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            ref={inputRef}
            value={query}
            onChangeText={(value) => { setQuery(value); setAiDraft(null); setAiMessage(null); }}
            placeholder={lang === 'de' ? 'z. B. 2 Eier, 500 g Reis, Milch 1 l' : 'e.g. 2 eggs, 500 g rice, milk 1 l'}
            placeholderTextColor={color.muted}
            multiline
            returnKeyType="done"
            blurOnSubmit
            style={styles.batchInput}
          />

          {query.trim() ? (
            <View style={styles.previewArea}>
              {parsedQuickAdd.items.length ? (
                <View style={styles.recognizedWrap}>
                  {parsedQuickAdd.items.map((item, index) => {
                    const ingredient = item.customIngredient ?? ingredientById.get(item.ingredientId);
                    if (!ingredient) return null;
                    return (
                      <View key={`${item.ingredientId}-${index}`} style={styles.recognizedChip}>
                        <Check size={15} />
                        <Text style={styles.recognizedText}>{ingredient.names[lang].one}{quickQuantity(item.quantity, item.unit)}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {parsedQuickAdd.unknown.length ? (
                <View style={styles.unknownInline}>
                  <Text style={styles.unknownInlineTitle}>{lang === 'de' ? 'Noch nicht erkannt' : 'Not recognized yet'}</Text>
                  <Text style={styles.unknownInlineText}>{parsedQuickAdd.unknown.join(', ')}</Text>
                  <Text style={styles.unknownInlineHint}>{lang === 'de' ? 'Die statische Liste kennt das nicht. Lass das installierte Modell die Eingabe lokal auf dem Handy verstehen.' : 'The static list does not know this. Let the installed model understand it locally on your phone.'}</Text>
                  <Pressable disabled={aiAnalyzing} onPress={() => void analyzeWithLocalAI()} style={({ pressed }) => [styles.aiButton, aiAnalyzing && styles.disabled, pressed && styles.pressed]}>
                    <Text style={styles.aiButtonText}>{aiAnalyzing ? (lang === 'de' ? 'KI denkt …' : 'AI is thinking …') : (lang === 'de' ? 'Mit lokaler KI erkennen' : 'Understand with local AI')}</Text>
                  </Pressable>
                </View>
              ) : null}

              {parsedQuickAdd.ambiguous.length ? (
                <View style={styles.unknownInline}>
                  <Text style={styles.unknownInlineTitle}>{lang === 'de' ? 'Bitte genauer schreiben' : 'Please be more specific'}</Text>
                  <Text style={styles.unknownInlineText}>{parsedQuickAdd.ambiguous.map((item) => item.raw).join(', ')}</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {aiMessage ? <Text style={styles.aiMessage}>{aiMessage}</Text> : null}

          <View style={styles.composerActions}>
            <Pressable onPress={() => router.push('/pantry/select')} style={({ pressed }) => [styles.listLink, pressed && styles.pressed]}>
              <Text style={styles.listLinkText}>{lang === 'de' ? 'Aus Liste wählen' : 'Choose from list'}</Text>
            </Pressable>
            <Pressable
              disabled={!parsedQuickAdd.items.length || saving}
              onPress={() => void addRecognized()}
              style={({ pressed }) => [styles.saveBatchButton, (!parsedQuickAdd.items.length || saving) && styles.disabled, pressed && styles.pressed]}
            >
              <Text style={styles.saveBatchText}>{saving ? (lang === 'de' ? 'Speichert …' : 'Saving …') : `${parsedQuickAdd.items.length || 0} ${lang === 'de' ? 'hinzufügen' : 'add'}`}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {addedNotice ? (
        <View style={styles.addedNotice}>
          <Check size={20} />
          <View style={styles.addedNoticeCopy}>
            <Text style={styles.addedNoticeTitle}>{addedNotice.count} {lang === 'de' ? (addedNotice.count === 1 ? 'Zutat hinzugefügt' : 'Zutaten hinzugefügt') : (addedNotice.count === 1 ? 'item added' : 'items added')}</Text>
            <Text style={styles.addedNoticeText}>{addedNotice.needsDetails ? (lang === 'de' ? `${addedNotice.needsDetails} ohne genaue Menge/Einheit. Du kannst das direkt in der Liste ergänzen.` : `${addedNotice.needsDetails} without an exact quantity/unit. You can complete that directly in the list.`) : (lang === 'de' ? 'Mengen und Einheiten wurden übernommen.' : 'Quantities and units were saved.')}</Text>
          </View>
          <Pressable onPress={() => setAddedNotice(null)} style={({ pressed }) => [styles.noticeDismiss, pressed && styles.pressed]}><Text style={styles.noticeDismissText}>×</Text></Pressable>
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroller}>
        {chips.map((chip) => (
          <Pressable key={chip.key} onPress={() => setFilter(chip.key)} style={({ pressed }) => [styles.chip, phone && styles.chipPhone, filter === chip.key && styles.chipActive, pressed && styles.pressed]}>
            <Text style={[styles.chipText, phone && styles.chipTextPhone, filter === chip.key && styles.chipTextActive]}>{chip.label} ({chip.count})</Text>
          </Pressable>
        ))}
      </ScrollView>

      {expiring.length > 0 ? (
        <>
          <SectionTitle title={lang === 'de' ? 'Bald verbrauchen' : 'Use soon'} icon={<WorriedOnionMini size={27} />} />
          <View style={styles.listCard}>{expiring.map((row, index) => <PantryRow key={row.batch.id} row={row} phone={phone} lang={lang} last={index === expiring.length - 1} />)}</View>
        </>
      ) : null}

      {stable.length > 0 ? (
        <>
          {expiring.length ? <SectionTitle title={lang === 'de' ? 'Im Vorrat' : 'In pantry'} /> : null}
          <View style={styles.listCard}>
            {stableVisible.map((row, index) => <PantryRow key={row.batch.id} row={row} phone={phone} lang={lang} last={index === stableVisible.length - 1 && hiddenStableCount === 0} />)}
            {hiddenStableCount > 0 ? (
              <Pressable style={({ pressed }) => [styles.showMore, pressed && styles.pressed]} onPress={() => setShowAllStable(true)}>
                <Text style={styles.showMoreText}>{lang === 'de' ? `Weitere ${hiddenStableCount} anzeigen` : `Show ${hiddenStableCount} more`}</Text>
                <Chevron size={18} />
              </Pressable>
            ) : null}
          </View>
        </>
      ) : null}

      {filtered.length === 0 ? (
        <View style={[styles.emptyCard, phone && styles.emptyCardPhone]}>
          <MagnifierPotato size={phone ? 58 : 76} />
          <View style={styles.emptyCopy}>
            <Text style={[styles.emptyTitle, phone && styles.emptyTitlePhone]}>{rows.length ? (lang === 'de' ? 'Hier ist nichts in dieser Kategorie.' : 'Nothing in this category.') : (lang === 'de' ? 'Dein Vorrat ist noch leer.' : 'Your pantry is still empty.')}</Text>
            <Text style={[styles.emptyText, phone && styles.emptyTextPhone]}>{rows.length ? (lang === 'de' ? 'Wähle „Alle“ oder eine andere Kategorie.' : 'Choose “All” or another category.') : (lang === 'de' ? 'Füge mehrere Zutaten in einer Eingabe hinzu – ohne die Seite zu verlassen.' : 'Add several ingredients in one input without leaving this page.')}</Text>
            {!rows.length ? (
              <Pressable onPress={openComposer} style={({ pressed }) => [styles.emptyAddButton, pressed && styles.pressed]}>
                <Plus size={18} stroke={color.onCharcoal} /><Text style={styles.emptyAddText}>{lang === 'de' ? 'Zutaten hinzufügen' : 'Add ingredients'}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </AppBackground>
  );
}

function SectionTitle({ title, icon }: { title: string; icon?: ReactNode }) {
  return <View style={styles.sectionHead}>{icon}<Text style={styles.sectionTitle}>{title}</Text><View style={styles.sectionLine} /></View>;
}

function PantryRow({ row, phone, lang, last }: { row: RowItem; phone: boolean; lang: 'de' | 'en'; last: boolean }) {
  const name = row.ingredient.names[lang].one;
  const missingDetails = row.batch.quantity == null || !row.batch.unit;
  return (
    <Pressable onPress={() => router.push({ pathname: '/pantry/[id]', params: { id: row.batch.id } })} style={({ pressed }) => [styles.listRow, phone && styles.listRowPhone, !last && styles.listDivider, pressed && styles.pressed]}>
      <View style={styles.rowIdentity}>
        <IngredientIllustration illustrationId={row.ingredient.illustrationId} name={name} size={phone ? 42 : 50} />
        <View style={styles.rowCopy}>
          <Text numberOfLines={1} style={[styles.rowTitle, phone && styles.rowTitlePhone]}>{name}</Text>
          <Text style={[styles.rowSub, phone && styles.rowSubPhone]}>{formatQuantity(row.batch, lang)}</Text>
          {missingDetails ? <Text style={styles.detailsHint}>{lang === 'de' ? 'Menge / Einheit ergänzen' : 'Add quantity / unit'}</Text> : null}
        </View>
      </View>
      <View style={styles.rowStatus}>
        <View style={styles.rowStatusCopy}>
          <Text style={[styles.rowStatusMain, phone && styles.rowStatusMainPhone]}>{statusHeadline(row.info, lang)}</Text>
          <Text numberOfLines={1} style={[styles.rowStatusSub, phone && styles.rowStatusSubPhone]}>{statusSubline(row.info, lang)}</Text>
        </View>
        <Chevron size={phone ? 18 : 22} />
      </View>
    </Pressable>
  );
}

function IconButton({ icon, onPress }: { icon: ReactNode; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>{icon}</Pressable>;
}

function quickQuantity(quantity?: number, unit?: string) {
  if (quantity == null) return '';
  const value = Number.isInteger(quantity) ? quantity : String(quantity).replace('.', ',');
  return ` · ${value}${unit ? ` ${unit}` : ''}`;
}

function matchesFilter(category: IngredientCategory, filter: FilterKey) {
  if (filter === 'all') return true;
  if (filter === 'vegetable') return category === 'vegetable' || category === 'herb';
  if (filter === 'fruit') return category === 'fruit';
  if (filter === 'grain') return category === 'grain';
  if (filter === 'dairy') return category === 'dairy';
  return !['vegetable', 'herb', 'fruit', 'grain', 'dairy'].includes(category);
}
function urgencySort(a: ExpiryInfo, b: ExpiryInfo) { return urgencyValue(b) - urgencyValue(a) || readableDays(a) - readableDays(b); }
function urgencyValue(info: ExpiryInfo) {
  switch (info.status) {
    case 'pastUseBy': return 100; case 'today': return 95; case 'soon': return 90 - (info.daysLeft ?? 0); case 'checkFirst': return 80; case 'ok': return 50 - (info.daysLeft ?? 0); case 'estimate': return 45 - (info.estimateRange?.[1] ?? 0); default: return 0;
  }
}
function readableDays(info: ExpiryInfo) { return typeof info.daysLeft === 'number' ? info.daysLeft : info.estimateRange?.[1] ?? 999; }
function formatQuantity(batch: PantryBatch, lang: 'de' | 'en') { return batch.quantity == null ? (lang === 'de' ? 'Menge noch offen' : 'Quantity not set') : `${Number.isInteger(batch.quantity) ? batch.quantity : String(batch.quantity).replace('.', ',')} ${batch.unit ?? ''}`.trim(); }
function statusHeadline(info: ExpiryInfo, lang: 'de' | 'en') {
  if (info.status === 'pastUseBy' || info.status === 'today') return lang === 'de' ? 'Heute' : 'Today';
  if (info.status === 'soon') return info.daysLeft === 1 ? (lang === 'de' ? 'Morgen' : 'Tomorrow') : `${info.daysLeft} ${lang === 'de' ? 'Tage' : 'days'}`;
  if (info.status === 'checkFirst') return lang === 'de' ? 'Prüfen' : 'Check';
  if (info.status === 'ok' && typeof info.daysLeft === 'number') return info.daysLeft >= 365 ? '∞' : `${info.daysLeft} ${lang === 'de' ? 'Tage' : 'days'}`;
  if (info.status === 'estimate' && info.estimateRange) return info.estimateRange[1] >= 365 ? '∞' : `${info.estimateRange[1]} ${lang === 'de' ? 'Tage' : 'days'}`;
  return '—';
}
function statusSubline(info: ExpiryInfo, lang: 'de' | 'en') {
  if (info.status === 'pastUseBy') return lang === 'de' ? 'Schon drüber' : 'Past use-by';
  if (info.status === 'today') return lang === 'de' ? 'Heute verbrauchen' : 'Use today';
  if (info.status === 'soon') return info.daysLeft === 1 ? (lang === 'de' ? 'Bald verbrauchen' : 'Use soon') : (lang === 'de' ? 'Noch frisch' : 'Still fresh');
  if (info.status === 'checkFirst') return lang === 'de' ? 'Riechen & schauen' : 'Look & smell';
  if (info.status === 'ok') return info.daysLeft && info.daysLeft >= 365 ? (lang === 'de' ? 'Haltbar' : 'Long-lasting') : (lang === 'de' ? 'Resttage' : 'Days left');
  if (info.status === 'estimate') return info.estimateRange && info.estimateRange[1] >= 365 ? (lang === 'de' ? 'Haltbar' : 'Long-lasting') : (lang === 'de' ? 'Geschätzt' : 'Estimated');
  return lang === 'de' ? 'Unbekannt' : 'Unknown';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', minHeight: 112, alignItems: 'center', gap: 14 },
  headerPhone: { minHeight: 92, gap: 8 },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { color: color.ink, fontSize: 42, lineHeight: 47, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 34, lineHeight: 38 },
  subtitle: { color: color.muted, fontSize: 15.5, lineHeight: 21, fontFamily: handFont, marginTop: 2 },
  subtitlePhone: { fontSize: 13.5, lineHeight: 18 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  addTopButton: { minHeight: 44, borderRadius: 14, backgroundColor: color.charcoal, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 7 },
  addTopText: { color: color.onCharcoal, fontSize: 14.5, fontWeight: '700', fontFamily: handFont },
  iconButton: { width: 44, height: 44, borderRadius: 14, borderWidth: 1.4, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },

  composerCard: { marginTop: 4, borderWidth: 1.5, borderColor: color.ink, borderRadius: 19, backgroundColor: color.surface, padding: 14, gap: 11 },
  composerHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  composerHeadCopy: { flex: 1, minWidth: 0 },
  composerTitle: { color: color.ink, fontSize: 20, lineHeight: 24, fontWeight: '700', fontFamily: handFont },
  composerSub: { color: color.muted, fontSize: 13.5, lineHeight: 19, fontFamily: handFont, marginTop: 2 },
  closeButton: { width: 34, height: 34, borderRadius: 11, borderWidth: 1.2, borderColor: color.divider, alignItems: 'center', justifyContent: 'center' },
  closeButtonText: { color: color.ink, fontSize: 25, lineHeight: 27, fontFamily: handFont },
  batchInput: { minHeight: 82, maxHeight: 150, borderWidth: 1.3, borderColor: color.divider, borderRadius: 14, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 11, color: color.ink, fontSize: 16, lineHeight: 22, fontFamily: handFont, textAlignVertical: 'top' },
  previewArea: { gap: 9 },
  recognizedWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  recognizedChip: { minHeight: 34, borderRadius: 999, borderWidth: 1.1, borderColor: color.ink, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: color.paper },
  recognizedText: { color: color.ink, fontSize: 13, fontFamily: handFont },
  unknownInline: { borderRadius: 12, borderWidth: 1, borderColor: color.divider, borderStyle: 'dashed', padding: 10 },
  unknownInlineTitle: { color: color.ink, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  unknownInlineText: { color: color.ink, fontSize: 13.5, lineHeight: 18, fontFamily: handFont, marginTop: 2 },
  unknownInlineHint: { color: color.muted, fontSize: 11.5, lineHeight: 16, fontFamily: handFont, marginTop: 3 },
  aiButton: { alignSelf: 'flex-start', marginTop: 8, minHeight: 38, borderRadius: 11, backgroundColor: color.charcoal, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  aiButtonText: { color: color.onCharcoal, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  aiMessage: { color: color.muted, fontSize: 12.5, lineHeight: 17, fontFamily: handFont },
  composerActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  listLink: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 4 },
  listLinkText: { color: color.ink, fontSize: 13.5, fontWeight: '700', fontFamily: handFont, textDecorationLine: 'underline' },
  saveBatchButton: { minHeight: 44, minWidth: 118, borderRadius: 13, backgroundColor: color.charcoal, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center' },
  saveBatchText: { color: color.onCharcoal, fontSize: 14.5, fontWeight: '700', fontFamily: handFont },
  disabled: { opacity: 0.38 },

  addedNotice: { marginTop: 10, borderWidth: 1.2, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 9 },
  addedNoticeCopy: { flex: 1, minWidth: 0 },
  addedNoticeTitle: { color: color.ink, fontSize: 14.5, fontWeight: '700', fontFamily: handFont },
  addedNoticeText: { color: color.muted, fontSize: 12.5, lineHeight: 17, fontFamily: handFont, marginTop: 2 },
  noticeDismiss: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  noticeDismissText: { color: color.ink, fontSize: 23, fontFamily: handFont },

  chipScroller: { gap: 7, paddingVertical: 14, paddingRight: 10 },
  chip: { minHeight: 40, borderWidth: 1.4, borderColor: color.ink, borderRadius: 14, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  chipPhone: { minHeight: 38, paddingHorizontal: 11 },
  chipActive: { backgroundColor: color.charcoal },
  chipText: { color: color.ink, fontSize: 14, fontFamily: handFont },
  chipTextPhone: { fontSize: 12.5 },
  chipTextActive: { color: color.onCharcoal, fontWeight: '700' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, marginBottom: 7 },
  sectionTitle: { color: color.ink, fontSize: 20, lineHeight: 24, fontWeight: '700', fontFamily: handFont },
  sectionLine: { flex: 1, height: 1.2, backgroundColor: color.divider },
  listCard: { borderWidth: 1.4, borderColor: color.ink, borderRadius: 17, backgroundColor: color.surface, overflow: 'hidden' },
  listRow: { minHeight: 78, paddingHorizontal: 13, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  listRowPhone: { minHeight: 70, paddingHorizontal: 9, paddingVertical: 8 },
  listDivider: { borderBottomWidth: 1, borderBottomColor: color.divider },
  rowIdentity: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 9 },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { color: color.ink, fontSize: 18, lineHeight: 22, fontWeight: '700', fontFamily: handFont },
  rowTitlePhone: { fontSize: 15.5, lineHeight: 19 },
  rowSub: { color: color.muted, fontSize: 13.5, lineHeight: 17, fontFamily: handFont, marginTop: 1 },
  rowSubPhone: { fontSize: 12, lineHeight: 15 },
  detailsHint: { color: color.warnInk, fontSize: 11.5, lineHeight: 15, fontWeight: '700', fontFamily: handFont, marginTop: 2 },
  rowStatus: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 },
  rowStatusCopy: { alignItems: 'flex-end', width: 82 },
  rowStatusMain: { color: color.ink, fontSize: 16.5, lineHeight: 20, fontWeight: '700', fontFamily: handFont, textAlign: 'right' },
  rowStatusMainPhone: { fontSize: 13.5, lineHeight: 17 },
  rowStatusSub: { color: color.muted, fontSize: 12, lineHeight: 15, fontFamily: handFont, textAlign: 'right', marginTop: 1 },
  rowStatusSubPhone: { fontSize: 10.5, lineHeight: 13 },
  showMore: { minHeight: 48, borderTopWidth: 1, borderTopColor: color.divider, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  showMoreText: { color: color.ink, fontSize: 13.5, fontFamily: handFont },

  emptyCard: { marginTop: 12, borderWidth: 1.4, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  emptyCardPhone: { padding: 13, gap: 9 },
  emptyCopy: { flex: 1, minWidth: 0 },
  emptyTitle: { color: color.ink, fontSize: 21, lineHeight: 25, fontWeight: '700', fontFamily: handFont },
  emptyTitlePhone: { fontSize: 18, lineHeight: 22 },
  emptyText: { color: color.muted, fontSize: 14.5, lineHeight: 20, fontFamily: handFont, marginTop: 4 },
  emptyTextPhone: { fontSize: 12.5, lineHeight: 17 },
  emptyAddButton: { alignSelf: 'flex-start', minHeight: 40, borderRadius: 12, backgroundColor: color.charcoal, marginTop: 9, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  emptyAddText: { color: color.onCharcoal, fontSize: 13, fontWeight: '700', fontFamily: handFont },
  pressed: { opacity: 0.72 },
});
