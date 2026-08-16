import { StyleSheet, Text, View } from 'react-native';
import type { ExpiryInfo, Lang } from '@/domain/types';
import { color, radius, space } from '@/design/tokens';
import { stringsFor } from '@/i18n';

interface Props {
  info: ExpiryInfo;
  lang: Lang;
}

/**
 * Small text badge for expiry status. Text carries the meaning; colour
 * is redundant reinforcement (spec §29). No emoji-only variants.
 */
export function ExpiryBadge({ info, lang }: Props) {
  const s = stringsFor(lang);
  let text: string;
  let tone: 'ok' | 'warn' | 'danger';
  switch (info.status) {
    case 'pastUseBy':
      text = s.pastUseByLabel;
      tone = 'danger';
      break;
    case 'today':
      text = s.today;
      tone = 'warn';
      break;
    case 'soon':
      text = s.daysLeftAbout(String(info.daysLeft ?? '?'));
      tone = 'warn';
      break;
    case 'checkFirst':
      text = s.checkFirst;
      tone = 'warn';
      break;
    case 'estimate':
      text = info.estimateRange
        ? s.estimatedRange(info.estimateRange[0], info.estimateRange[1])
        : s.useSoon;
      tone = 'ok';
      break;
    case 'ok':
      text = s.daysLeftAbout(String(info.daysLeft ?? '?'));
      tone = 'ok';
      break;
    default:
      text = '—';
      tone = 'ok';
  }
  return (
    <View style={[styles.badge, tone === 'warn' && styles.warn, tone === 'danger' && styles.danger]}>
      <Text style={[styles.text, tone === 'warn' && styles.warnText, tone === 'danger' && styles.dangerText]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: color.divider,
    backgroundColor: color.surface,
  },
  warn: { backgroundColor: color.warnBg, borderColor: 'transparent' },
  danger: { backgroundColor: color.dangerBg, borderColor: 'transparent' },
  text: { fontSize: 12, fontWeight: '600', color: color.ink },
  warnText: { color: color.warnInk },
  dangerText: { color: color.dangerInk },
});
