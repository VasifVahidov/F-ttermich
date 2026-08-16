import { useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color } from '@/design/tokens';
import { expiryInfo } from '@/domain/expiry/expiry';
import type { ExpiryInfo, Ingredient, IngredientCategory, PantryBatch } from '@/domain/types';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { BasketIcon, CameraIcon, ChefHatIcon, MoreIcon } from '@/illustrations/HomeArt';
import { Chevron, Plus, Search } from '@/illustrations/icons';
import { BlobChef, MagnifierPotato, PantryHero, SortIcon, WorriedOnionMini } from '@/illustrations/PantryArt';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

type FilterKey = 'all' | 'vegetable' | 'fruit' | 'grain' | 'dairy' | 'other';
type RowItem = { batch: PantryBatch; ingredient: Ingredient; info: ExpiryInfo };

export default function PantryScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const desktop = width >= 900;
  const { pantry, ingredientById } = useAppState();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showAllStable, setShowAllStable] = useState(false);
  const todayIso = new Date().toISOString().slice(0, 10);

  const rows = useMemo<RowItem[]>(() => pantry.map((batch) => {
    const ingredient = ingredientById.get(batch.ingredientId);
    return ingredient ? { batch, ingredient, info: expiryInfo(batch, ingredient, todayIso) } : null;
  }).filter(Boolean) as RowItem[], [pantry, ingredientById, todayIso]);

  const groups: Array<{ key: FilterKey; label: string; categories?: IngredientCategory[] }> = [
    { key: 'all', label: 'Alle' },
    { key: 'vegetable', label: 'Gemüse', categories: ['vegetable', 'herb'] },
    { key: 'fruit', label: 'Obst', categories: ['fruit'] },
    { key: 'grain', label: 'Getreide', categories: ['grain'] },
    { key: 'dairy', label: 'Milchprodukte', categories: ['dairy'] },
    { key: 'other', label: 'Sonstiges', categories: ['protein', 'canned', 'oil', 'sauce', 'spice', 'baking', 'other'] },
  ];

  const chips = groups.map((group) => ({
    ...group,
    count: rows.filter((row) => group.key === 'all' || group.categories?.includes(row.ingredient.category)).length,
  }));
  const filtered = rows.filter((row) => matchesFilter(row.ingredient.category, filter));
  const expiring = filtered.filter((row) => ['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).sort((a, b) => urgencySort(a.info, b.info));
  const stable = filtered.filter((row) => !['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).sort((a, b) => urgencySort(a.info, b.info));
  const stableVisible = showAllStable ? stable : stable.slice(0, phone ? 4 : 5);
  const hiddenStableCount = Math.max(0, stable.length - stableVisible.length);
  const expiringSoonCount = rows.filter((row) => ['pastUseBy', 'today', 'soon', 'checkFirst'].includes(row.info.status)).length;

  return (
    <AppBackground>
      <View style={[styles.header, phone && styles.headerPhone]}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, phone && styles.titlePhone]}>Vorrat</Text>
          <Text style={[styles.subtitle, phone && styles.subtitlePhone]}>Deine Zutaten. Übersichtlich. Echt.</Text>
          <View style={styles.headerActions}>
            <IconButton icon={<Search size={phone ? 23 : 27} />} onPress={() => {}} />
            <IconButton icon={<MoreIcon size={phone ? 23 : 27} />} onPress={() => router.push('/settings')} />
          </View>
        </View>
        <View style={styles.heroArt}>
          <PantryHero width={phone ? 132 : desktop ? 220 : 170} />
        </View>
      </View>

      <View style={styles.summaryGrid}>
        <SummaryCard
          phone={phone}
          icon={<BlobChef size={phone ? 34 : 44} />}
          title={`${filtered.length} Zutaten`}
          subtitle="im Vorrat"
          action="Alle anzeigen"
        />
        <SummaryCard
          phone={phone}
          icon={<WorriedOnionMini size={phone ? 34 : 44} />}
          title={`${expiringSoonCount} bald schlecht`}
          subtitle="In den nächsten 3 Tagen"
          action="Ansehen"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroller}>
        {chips.map((chip) => (
          <Pressable key={chip.key} onPress={() => setFilter(chip.key)} style={({ pressed }) => [styles.chip, phone && styles.chipPhone, filter === chip.key && styles.chipActive, pressed && styles.pressed]}>
            <Text style={[styles.chipText, phone && styles.chipTextPhone, filter === chip.key && styles.chipTextActive]}>{chip.label} ({chip.count})</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.sortWrap}>
        <Pressable style={({ pressed }) => [styles.sortButton, phone && styles.sortButtonPhone, pressed && styles.pressed]}>
          <SortIcon size={phone ? 19 : 22} />
          <Text style={[styles.sortText, phone && styles.sortTextPhone]}>Sortieren: Ablauf ↑</Text>
        </Pressable>
      </View>

      {expiring.length > 0 ? (
        <>
          <SectionTitle title="Bald schlecht" />
          <View style={styles.listCard}>{expiring.map((row, index) => <PantryRow key={row.batch.id} row={row} phone={phone} last={index === expiring.length - 1} />)}</View>
        </>
      ) : null}

      {stable.length > 0 ? (
        <>
          <SectionTitle title="Gut im Griff" />
          <View style={styles.listCard}>
            {stableVisible.map((row, index) => <PantryRow key={row.batch.id} row={row} phone={phone} last={index === stableVisible.length - 1 && hiddenStableCount === 0} />)}
            {hiddenStableCount > 0 ? (
              <Pressable style={({ pressed }) => [styles.showMore, pressed && styles.pressed]} onPress={() => setShowAllStable(true)}>
                <Text style={styles.showMoreText}>Weitere {hiddenStableCount} Zutaten anzeigen</Text>
                <Chevron size={18} />
              </Pressable>
            ) : null}
          </View>
        </>
      ) : null}

      {filtered.length === 0 ? (
        <View style={[styles.emptyCard, phone && styles.emptyCardPhone]}>
          <MagnifierPotato size={phone ? 68 : 88} />
          <View style={styles.emptyCopy}>
            <Text style={[styles.emptyTitle, phone && styles.emptyTitlePhone]}>Hier ist es noch leer.</Text>
            <Text style={[styles.emptyText, phone && styles.emptyTextPhone]}>Füge Zutaten hinzu, dann siehst du sofort, was bald wegmuss und was noch entspannt liegt.</Text>
          </View>
        </View>
      ) : null}

      <View style={[styles.actionGrid, phone && styles.actionGridPhone]}>
        <ActionButton icon={<Plus size={phone ? 23 : 28} />} title="Zutat hinzufügen" subtitle="Manuell eingeben" onPress={() => router.push('/pantry/add')} />
        <ActionButton icon={<CameraIcon size={phone ? 27 : 34} />} title="Foto / Scannen" subtitle="Erkennen lassen" onPress={() => router.push('/pantry/add')} />
        <ActionButton icon={<BasketIcon size={phone ? 25 : 30} />} title="Einkaufsliste" subtitle="Fehlendes abhaken" onPress={() => router.push('/shopping')} />
        <ActionButton full={phone} icon={<ChefHatIcon size={phone ? 25 : 30} />} title="Verbrauchen zuerst" subtitle="Rezepte finden" onPress={() => router.push('/results')} />
      </View>

      <AppBottomNav active="pantry" />
    </AppBackground>
  );
}

function SummaryCard({ icon, title, subtitle, action, phone }: { icon: ReactNode; title: string; subtitle: string; action: string; phone: boolean }) {
  return (
    <View style={[styles.summaryCard, phone && styles.summaryCardPhone]}>
      <View style={styles.summaryIcon}>{icon}</View>
      <View style={styles.summaryCopy}>
        <Text numberOfLines={2} style={[styles.summaryTitle, phone && styles.summaryTitlePhone]}>{title}</Text>
        <Text numberOfLines={2} style={[styles.summarySubtitle, phone && styles.summarySubtitlePhone]}>{subtitle}</Text>
        <View style={styles.summaryAction}><Text style={[styles.summaryActionText, phone && styles.summaryActionTextPhone]}>{action}</Text><Chevron size={phone ? 15 : 17} /></View>
      </View>
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <View style={styles.sectionHead}><Text style={styles.sectionTitle}>{title}</Text><View style={styles.sectionLine} /></View>;
}

function PantryRow({ row, phone, last }: { row: RowItem; phone: boolean; last: boolean }) {
  const name = row.ingredient.names.de.one;
  return (
    <Pressable onPress={() => router.push({ pathname: '/pantry/[id]', params: { id: row.batch.id } })} style={({ pressed }) => [styles.listRow, phone && styles.listRowPhone, !last && styles.listDivider, pressed && styles.pressed]}>
      <View style={styles.rowIdentity}>
        <IngredientIllustration illustrationId={row.ingredient.illustrationId} name={name} size={phone ? 44 : 54} />
        <View style={styles.rowCopy}>
          <Text numberOfLines={1} style={[styles.rowTitle, phone && styles.rowTitlePhone]}>{name}</Text>
          <Text style={[styles.rowSub, phone && styles.rowSubPhone]}>{formatQuantity(row.batch)}</Text>
        </View>
      </View>
      <View style={styles.rowStatus}>
        <View style={styles.rowStatusCopy}>
          <Text style={[styles.rowStatusMain, phone && styles.rowStatusMainPhone]}>{statusHeadline(row.info)}</Text>
          <Text numberOfLines={1} style={[styles.rowStatusSub, phone && styles.rowStatusSubPhone]}>{statusSubline(row.info)}</Text>
        </View>
        <Chevron size={phone ? 18 : 22} />
      </View>
    </Pressable>
  );
}

function ActionButton({ icon, title, subtitle, onPress, full }: { icon: ReactNode; title: string; subtitle: string; onPress: () => void; full?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.actionButton, full && styles.actionButtonFull, pressed && styles.pressed]}>
      <View style={styles.actionIcon}>{icon}</View>
      <View style={styles.actionCopy}><Text style={styles.actionTitle}>{title}</Text><Text style={styles.actionSub}>{subtitle}</Text></View>
    </Pressable>
  );
}

function IconButton({ icon, onPress }: { icon: ReactNode; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>{icon}</Pressable>;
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
function formatQuantity(batch: PantryBatch) { return batch.quantity == null ? 'Vorrat vorhanden' : `${Number.isInteger(batch.quantity) ? batch.quantity : String(batch.quantity).replace('.', ',')} ${batch.unit ?? ''}`.trim(); }
function statusHeadline(info: ExpiryInfo) {
  if (info.status === 'pastUseBy' || info.status === 'today') return 'Heute';
  if (info.status === 'soon') return info.daysLeft === 1 ? 'Morgen' : `${info.daysLeft} Tage`;
  if (info.status === 'checkFirst') return 'Prüfen';
  if (info.status === 'ok' && typeof info.daysLeft === 'number') return info.daysLeft >= 365 ? '∞' : `${info.daysLeft} Tage`;
  if (info.status === 'estimate' && info.estimateRange) return info.estimateRange[1] >= 365 ? '∞' : `${info.estimateRange[1]} Tage`;
  return '—';
}
function statusSubline(info: ExpiryInfo) {
  if (info.status === 'pastUseBy') return 'Schon drüber'; if (info.status === 'today') return 'Heute verbrauchen'; if (info.status === 'soon') return info.daysLeft === 1 ? 'Bald verbrauchen' : 'Noch frisch'; if (info.status === 'checkFirst') return 'Riechen & schauen'; if (info.status === 'ok') return info.daysLeft && info.daysLeft >= 365 ? 'Haltbar' : 'Resttage'; if (info.status === 'estimate') return info.estimateRange && info.estimateRange[1] >= 365 ? 'Haltbar' : 'Geschätzt'; return 'Unbekannt';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', minHeight: 210, alignItems: 'center', justifyContent: 'space-between', gap: 18 },
  headerPhone: { minHeight: 150, alignItems: 'flex-start', gap: 6 },
  headerCopy: { flex: 1, minWidth: 0, paddingTop: 8 },
  title: { color: color.ink, fontSize: 46, lineHeight: 51, fontWeight: '700', fontFamily: handFont },
  titlePhone: { fontSize: 32, lineHeight: 37 },
  subtitle: { color: color.ink, fontSize: 19, lineHeight: 25, fontFamily: handFont, marginTop: 6 },
  subtitlePhone: { fontSize: 15, lineHeight: 20, maxWidth: 230 },
  headerActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  iconButton: { width: 44, height: 44, borderRadius: 14, borderWidth: 1.5, borderColor: color.ink, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  heroArt: { flexShrink: 0, alignItems: 'center' },

  summaryGrid: { flexDirection: 'row', gap: 12, marginTop: 2 },
  summaryCard: { flex: 1, minWidth: 0, minHeight: 118, borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  summaryCardPhone: { minHeight: 106, padding: 12, gap: 8, borderRadius: 18 },
  summaryIcon: { width: 46, alignItems: 'center', flexShrink: 0 },
  summaryCopy: { flex: 1, minWidth: 0 },
  summaryTitle: { color: color.ink, fontSize: 20, lineHeight: 24, fontWeight: '700', fontFamily: handFont },
  summaryTitlePhone: { fontSize: 16, lineHeight: 20 },
  summarySubtitle: { color: color.ink, fontSize: 15, lineHeight: 20, fontFamily: handFont, marginTop: 3 },
  summarySubtitlePhone: { fontSize: 12.5, lineHeight: 16 },
  summaryAction: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 7 },
  summaryActionText: { color: color.ink, fontSize: 15, fontFamily: handFont },
  summaryActionTextPhone: { fontSize: 12.5 },

  chipScroller: { gap: 8, paddingVertical: 16, paddingRight: 10 },
  chip: { minHeight: 44, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  chipPhone: { minHeight: 40, paddingHorizontal: 12 },
  chipActive: { backgroundColor: color.charcoal },
  chipText: { color: color.ink, fontSize: 16, fontFamily: handFont },
  chipTextPhone: { fontSize: 13.5 },
  chipTextActive: { color: color.onCharcoal, fontWeight: '700' },

  sortWrap: { alignItems: 'flex-end', marginBottom: 4 },
  sortButton: { minHeight: 46, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 8 },
  sortButtonPhone: { minHeight: 42, paddingHorizontal: 12 },
  sortText: { color: color.ink, fontSize: 16, fontFamily: handFont },
  sortTextPhone: { fontSize: 13.5 },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, marginBottom: 8 },
  sectionTitle: { color: color.ink, fontSize: 23, lineHeight: 28, fontWeight: '700', fontFamily: handFont },
  sectionLine: { flex: 1, height: 1.5, backgroundColor: color.divider },
  listCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden' },
  listRow: { minHeight: 82, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  listRowPhone: { minHeight: 72, paddingHorizontal: 10, paddingVertical: 8 },
  listDivider: { borderBottomWidth: 1, borderBottomColor: color.divider },
  rowIdentity: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { color: color.ink, fontSize: 19, lineHeight: 23, fontWeight: '700', fontFamily: handFont },
  rowTitlePhone: { fontSize: 16, lineHeight: 20 },
  rowSub: { color: color.ink, fontSize: 14, lineHeight: 18, fontFamily: handFont, marginTop: 2 },
  rowSubPhone: { fontSize: 12.5, lineHeight: 16 },
  rowStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0 },
  rowStatusCopy: { alignItems: 'flex-end', width: 92 },
  rowStatusMain: { color: color.ink, fontSize: 18, lineHeight: 21, fontWeight: '700', fontFamily: handFont, textAlign: 'right' },
  rowStatusMainPhone: { fontSize: 14.5, lineHeight: 18 },
  rowStatusSub: { color: color.ink, fontSize: 13, lineHeight: 17, fontFamily: handFont, textAlign: 'right', marginTop: 2 },
  rowStatusSubPhone: { fontSize: 11.5, lineHeight: 14 },
  showMore: { minHeight: 50, borderTopWidth: 1, borderTopColor: color.divider, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  showMoreText: { color: color.ink, fontSize: 14, fontFamily: handFont },

  emptyCard: { marginTop: 18, borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 },
  emptyCardPhone: { padding: 14, gap: 10, borderRadius: 18 },
  emptyCopy: { flex: 1, minWidth: 0 },
  emptyTitle: { color: color.ink, fontSize: 23, lineHeight: 27, fontWeight: '700', fontFamily: handFont },
  emptyTitlePhone: { fontSize: 19, lineHeight: 23 },
  emptyText: { color: color.ink, fontSize: 16, lineHeight: 22, fontFamily: handFont, marginTop: 5 },
  emptyTextPhone: { fontSize: 13.5, lineHeight: 18 },

  actionGrid: { marginTop: 18, flexDirection: 'row', gap: 12 },
  actionGridPhone: { flexWrap: 'wrap', gap: 10 },
  actionButton: { flex: 1, minWidth: 0, minHeight: 78, borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 9 },
  actionButtonFull: { flexBasis: '100%' },
  actionIcon: { width: 34, alignItems: 'center', flexShrink: 0 },
  actionCopy: { flex: 1, minWidth: 0 },
  actionTitle: { color: color.ink, fontSize: 15.5, lineHeight: 19, fontWeight: '700', fontFamily: handFont },
  actionSub: { color: color.ink, fontSize: 12.5, lineHeight: 16, fontFamily: handFont, marginTop: 2 },
  pressed: { opacity: 0.76 },
});
