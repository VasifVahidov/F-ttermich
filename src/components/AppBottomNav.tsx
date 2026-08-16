import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { BasketIcon, ChefHatIcon, DownloadIcon, HomeIcon, LeafIcon } from '@/illustrations/HomeArt';
import { color } from '@/design/tokens';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

type ActiveKey = 'home' | 'pantry' | 'saved' | 'tips' | 'downloads';

export function AppBottomNav({ active }: { active: ActiveKey }) {
  const { width } = useWindowDimensions();
  const { lang } = useAppState();
  const s = stringsFor(lang);
  const phone = width < 600;
  const iconSize = phone ? 24 : 28;
  const items: Array<{ key: ActiveKey; label: string; icon: ReactNode; onPress: () => void }> = [
    { key: 'home', label: s.navStart, icon: <HomeIcon size={iconSize} />, onPress: () => router.replace('/') },
    { key: 'pantry', label: s.navPantry, icon: <BasketIcon size={iconSize} />, onPress: () => router.push('/pantry') },
    { key: 'saved', label: s.navSaved, icon: <ChefHatIcon size={iconSize} />, onPress: () => router.push('/saved') },
    { key: 'tips', label: s.navTips, icon: <LeafIcon size={iconSize} />, onPress: () => router.push('/tips') },
    { key: 'downloads', label: s.navDownloads, icon: <DownloadIcon size={iconSize} />, onPress: () => router.push('/packs') },
  ];

  return (
    <View style={[styles.nav, phone && styles.navPhone]}>
      {items.map((item) => {
        const selected = item.key === active;
        return (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.item, phone && styles.itemPhone, pressed && styles.pressed]}
          >
            <View style={styles.icon}>{item.icon}</View>
            <Text numberOfLines={1} style={[styles.label, phone && styles.labelPhone, selected && styles.labelActive]}>{item.label}</Text>
            <View style={[styles.underline, selected && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    minHeight: 76,
    borderWidth: 1.8,
    borderColor: color.ink,
    borderRadius: 20,
    backgroundColor: color.surface,
    paddingHorizontal: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  navPhone: {
    minHeight: 66,
    borderRadius: 18,
    paddingHorizontal: 2,
    paddingVertical: 7,
  },
  item: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  itemPhone: { gap: 2 },
  icon: { height: 28, justifyContent: 'center' },
  label: {
    color: color.ink,
    fontSize: 13,
    lineHeight: 17,
    fontFamily: handFont,
    textAlign: 'center',
  },
  labelPhone: { fontSize: 10.5, lineHeight: 13 },
  labelActive: { fontWeight: '700' },
  underline: { width: 28, height: 2.5, borderRadius: 999, backgroundColor: 'transparent' },
  underlineActive: { backgroundColor: color.ink },
  pressed: { opacity: 0.72 },
});
