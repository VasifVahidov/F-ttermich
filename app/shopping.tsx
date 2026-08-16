import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Check, Plus, Trash } from '@/illustrations/icons';
import { BasketIcon } from '@/illustrations/HomeArt';
import { IngredientIllustration } from '@/illustrations/ingredients';
import { createManualShoppingItem, formatShoppingAmount, shoppingListSummary, toggleShoppingItem } from '@/domain/shopping/shoppingList';
import { parseInput } from '@/domain/parsing/parser';
import type { Ingredient, ShoppingListItem } from '@/domain/types';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function ShoppingListScreen() {
  const { width } = useWindowDimensions();
  const phone = width < 600;
  const {
    lang,
    ingredients,
    ingredientById,
    shoppingList,
    addShoppingItems,
    updateShoppingItem,
    removeShoppingItem,
    clearCheckedShoppingItems,
  } = useAppState();
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const copy = lang === 'de' ? DE : EN;
  const summary = shoppingListSummary(shoppingList);
  const openItems = shoppingList.filter((item) => !item.checked);
  const checkedItems = shoppingList.filter((item) => item.checked);

  const add = async () => {
    const raw = query.trim();
    if (!raw) return;
    const parsed = parseInput(raw, ingredients);
    const first = parsed.ingredients[0];
    let item: ShoppingListItem;
    if (first) {
      const ingredient = ingredientById.get(first.ingredientId);
      item = createManualShoppingItem({
        label: ingredient?.names[lang]?.one ?? ingredient?.names.de.one ?? first.raw,
        ingredientId: first.ingredientId,
        quantity: first.quantity,
        unit: first.unit,
      });
    } else {
      const custom = parseCustomAmount(raw);
      item = createManualShoppingItem(custom);
    }
    await addShoppingItems([item]);
    setQuery('');
    setNotice(copy.added);
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.squareButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry')}>
          <ArrowBack size={24} />
        </Pressable>
        <View style={[styles.countPill, phone && styles.countPillPhone]}>
          <BasketIcon size={phone ? 22 : 26} />
          <Text style={[styles.countText, phone && styles.countTextPhone]}>{summary.open} {copy.open}</Text>
        </View>
      </View>

      <Text style={[styles.title, phone && styles.titlePhone]}>{copy.title}</Text>
      <Text style={[styles.subtitle, phone && styles.subtitlePhone]}>{copy.subtitle}</Text>

      <View style={[styles.addCard, phone && styles.addCardPhone]}>
        <Text style={[styles.addLabel, phone && styles.addLabelPhone]}>{copy.addLabel}</Text>
        <View style={[styles.addRow, phone && styles.addRowPhone]}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => void add()}
            returnKeyType="done"
            placeholder={copy.placeholder}
            placeholderTextColor={color.muted}
            style={[styles.input, phone && styles.inputPhone]}
          />
          <Pressable
            disabled={!query.trim()}
            style={({ pressed }) => [styles.addButton, phone && styles.addButtonPhone, !query.trim() && styles.disabled, pressed && styles.pressed]}
            onPress={() => void add()}
          >
            <Plus size={20} stroke={color.onCharcoal} />
            <Text style={styles.addButtonText}>{copy.add}</Text>
          </Pressable>
        </View>
        <Text style={styles.helper}>{copy.helper}</Text>
      </View>

      {notice ? <Pressable onPress={() => setNotice(null)} style={styles.notice}><Check size={17} /><Text style={styles.noticeText}>{notice}</Text></Pressable> : null}

      {openItems.length ? (
        <Section title={copy.toBuy} count={openItems.length}>
          <View style={styles.listCard}>
            {openItems.map((item, index) => (
              <ShoppingRow
                key={item.id}
                item={item}
                phone={phone}
                lang={lang}
                ingredientById={ingredientById}
                last={index === openItems.length - 1}
                onToggle={() => void updateShoppingItem(toggleShoppingItem(item, true))}
                onRemove={() => void removeShoppingItem(item.id)}
              />
            ))}
          </View>
        </Section>
      ) : null}

      {checkedItems.length ? (
        <Section title={copy.bought} count={checkedItems.length} action={copy.clear} onAction={() => void clearCheckedShoppingItems()}>
          <View style={styles.listCard}>
            {checkedItems.map((item, index) => (
              <ShoppingRow
                key={item.id}
                item={item}
                phone={phone}
                lang={lang}
                ingredientById={ingredientById}
                last={index === checkedItems.length - 1}
                onToggle={() => void updateShoppingItem(toggleShoppingItem(item, false))}
                onRemove={() => void removeShoppingItem(item.id)}
              />
            ))}
          </View>
        </Section>
      ) : null}

      {!shoppingList.length ? (
        <View style={[styles.emptyCard, phone && styles.emptyCardPhone]}>
          <View style={styles.emptyIcon}><BasketIcon size={phone ? 48 : 62} /></View>
          <View style={styles.emptyCopy}>
            <Text style={[styles.emptyTitle, phone && styles.emptyTitlePhone]}>{copy.emptyTitle}</Text>
            <Text style={[styles.emptyText, phone && styles.emptyTextPhone]}>{copy.emptyText}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.localNote}>
        <Text style={styles.localNoteText}>{copy.local}</Text>
      </View>
    </AppBackground>
  );
}

function Section({ title, count, action, onAction, children }: { title: string; count: number; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title} ({count})</Text>
        {action ? <Pressable onPress={onAction} style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}><Text style={styles.clearText}>{action}</Text></Pressable> : null}
      </View>
      {children}
    </View>
  );
}

function ShoppingRow({ item, phone, lang, ingredientById, last, onToggle, onRemove }: {
  item: ShoppingListItem;
  phone: boolean;
  lang: 'de' | 'en';
  ingredientById: Map<string, Ingredient>;
  last: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const ingredient = item.ingredientId ? ingredientById.get(item.ingredientId) : undefined;
  const label = ingredient?.names[lang]?.one ?? item.label;
  const amount = formatShoppingAmount(item);
  return (
    <View style={[styles.row, phone && styles.rowPhone, !last && styles.rowDivider, item.checked && styles.rowChecked]}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} onPress={onToggle} style={({ pressed }) => [styles.checkBox, item.checked && styles.checkBoxActive, pressed && styles.pressed]}>
        {item.checked ? <Check size={18} stroke={color.onCharcoal} /> : null}
      </Pressable>
      <View style={styles.rowArt}>
        <IngredientIllustration illustrationId={ingredient?.illustrationId} name={label} size={phone ? 42 : 50} />
      </View>
      <View style={styles.rowCopy}>
        <Text numberOfLines={2} style={[styles.rowTitle, phone && styles.rowTitlePhone, item.checked && styles.rowTitleChecked]}>{label}</Text>
        <Text style={[styles.rowMeta, phone && styles.rowMetaPhone]}>{amount || (item.source === 'recipe' ? (lang === 'de' ? 'Für ein Rezept' : 'For a recipe') : (lang === 'de' ? 'Ohne Menge' : 'No amount'))}</Text>
      </View>
      <Pressable accessibilityLabel={lang === 'de' ? 'Entfernen' : 'Remove'} onPress={onRemove} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
        <Trash size={19} />
      </Pressable>
    </View>
  );
}

function parseCustomAmount(raw: string): { label: string; quantity?: number; unit?: string } {
  const match = raw.match(/^\s*(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|stück|stk|bund|dose|dosen|packung|packungen)?\.?\s+(.+)$/i);
  if (!match) return { label: raw };
  return {
    label: match[3].trim(),
    quantity: Number.parseFloat(match[1].replace(',', '.')),
    unit: match[2]?.toLowerCase(),
  };
}

const DE = {
  title: 'Einkaufsliste', subtitle: 'Fehlendes sammeln. Im Laden abhaken.', open: 'offen',
  addLabel: 'Schnell hinzufügen', placeholder: 'z. B. 2 Tomaten oder Spülmittel', add: 'Hinzufügen',
  helper: 'Bekannte Lebensmittel werden mit deinem Offline-Katalog verknüpft. Andere Dinge bleiben als eigener Text.',
  added: 'Zur Einkaufsliste hinzugefügt.', toBuy: 'Noch kaufen', bought: 'Erledigt', clear: 'Erledigte löschen',
  emptyTitle: 'Noch nichts auf der Liste.', emptyText: 'Füge etwas oben hinzu oder übernimm fehlende Zutaten direkt aus einem Rezept.',
  local: 'Die Liste bleibt lokal auf diesem Gerät und funktioniert ohne Internet.',
};
const EN = {
  title: 'Shopping list', subtitle: 'Collect what is missing. Tick it off in the shop.', open: 'open',
  addLabel: 'Quick add', placeholder: 'e.g. 2 tomatoes or washing-up liquid', add: 'Add',
  helper: 'Known foods are linked to your offline catalogue. Other things stay as your own text.',
  added: 'Added to the shopping list.', toBuy: 'Still to buy', bought: 'Done', clear: 'Clear completed',
  emptyTitle: 'Nothing on the list yet.', emptyText: 'Add something above or take missing ingredients directly from a recipe.',
  local: 'The list stays locally on this device and works without internet.',
};

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  squareButton: { width: 54, height: 54, borderWidth: 1.6, borderColor: color.ink, borderRadius: 16, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  countPill: { minHeight: 48, borderWidth: 1.4, borderColor: color.ink, borderRadius: 999, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 16 },
  countPillPhone: { minHeight: 42, paddingHorizontal: 12 },
  countText: { ...type.body, fontFamily: handFont, fontWeight: '700', fontSize: 16 },
  countTextPhone: { fontSize: 14 },
  title: { ...type.title, fontFamily: handFont, fontSize: 48, lineHeight: 54, marginTop: 18 },
  titlePhone: { fontSize: 34, lineHeight: 40, marginTop: 14 },
  subtitle: { ...type.bodyBig, fontFamily: handFont, fontSize: 20, lineHeight: 27, marginTop: 4 },
  subtitlePhone: { fontSize: 16, lineHeight: 22 },
  addCard: { marginTop: 18, borderWidth: 1.6, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 18 },
  addCardPhone: { padding: 13, borderRadius: 17 },
  addLabel: { ...type.h2, fontFamily: handFont, fontSize: 20, marginBottom: 10 },
  addLabelPhone: { fontSize: 17 },
  addRow: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  addRowPhone: { flexDirection: 'column' },
  input: { flex: 1, minHeight: 54, borderWidth: 1.4, borderColor: color.ink, borderRadius: 14, paddingHorizontal: 15, color: color.ink, backgroundColor: color.paper, fontFamily: handFont, fontSize: 17 },
  inputPhone: { minHeight: 49, fontSize: 15 },
  addButton: { minWidth: 155, minHeight: 54, borderRadius: 14, backgroundColor: color.charcoal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  addButtonPhone: { minWidth: 0, minHeight: 48 },
  addButtonText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 16, fontWeight: '700' },
  helper: { ...type.muted, fontFamily: handFont, marginTop: 9, fontSize: 13, lineHeight: 18 },
  notice: { marginTop: 10, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 12, backgroundColor: color.warnBg, paddingHorizontal: 12, paddingVertical: 8 },
  noticeText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  section: { marginTop: 20 },
  sectionHeader: { minHeight: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionTitle: { ...type.title, fontFamily: handFont, fontSize: 22, lineHeight: 27 },
  clearButton: { paddingVertical: 8, paddingHorizontal: 8 },
  clearText: { ...type.body, fontFamily: handFont, fontSize: 14, textDecorationLine: 'underline' },
  listCard: { borderWidth: 1.5, borderColor: color.ink, borderRadius: 18, backgroundColor: color.surface, overflow: 'hidden' },
  row: { minHeight: 78, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowPhone: { minHeight: 69, paddingHorizontal: 10, gap: 9 },
  rowDivider: { borderBottomWidth: 1, borderColor: color.divider },
  rowChecked: { opacity: 0.64 },
  checkBox: { width: 30, height: 30, borderWidth: 1.8, borderColor: color.ink, borderRadius: 9, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  checkBoxActive: { backgroundColor: color.charcoal },
  rowArt: { width: 54, alignItems: 'center' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { ...type.h2, fontFamily: handFont, fontSize: 18, lineHeight: 23 },
  rowTitlePhone: { fontSize: 16, lineHeight: 20 },
  rowTitleChecked: { textDecorationLine: 'line-through' },
  rowMeta: { ...type.muted, fontFamily: handFont, fontSize: 14, marginTop: 3 },
  rowMetaPhone: { fontSize: 12 },
  deleteButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { marginTop: 22, borderWidth: 1.5, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, minHeight: 170, padding: 22, flexDirection: 'row', alignItems: 'center', gap: 20 },
  emptyCardPhone: { minHeight: 135, padding: 15, gap: 13 },
  emptyIcon: { width: 82, alignItems: 'center' },
  emptyCopy: { flex: 1 },
  emptyTitle: { ...type.title, fontFamily: handFont, fontSize: 24 },
  emptyTitlePhone: { fontSize: 19 },
  emptyText: { ...type.body, fontFamily: handFont, fontSize: 17, lineHeight: 24, marginTop: 6 },
  emptyTextPhone: { fontSize: 14, lineHeight: 20 },
  localNote: { marginTop: 18, borderLeftWidth: 3, borderColor: color.ink, paddingLeft: 12 },
  localNoteText: { ...type.muted, fontFamily: handFont, fontSize: 13 },
  disabled: { opacity: 0.42 },
  pressed: { opacity: 0.72 },
});
