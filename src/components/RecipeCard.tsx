import { StyleSheet, Text, View } from 'react-native';
import type { RecipeMatch } from '@/domain/matching/matcher';
import type { Lang } from '@/domain/types';
import { color, radius, space, type } from '@/design/tokens';
import { stringsFor } from '@/i18n';
import { FutterCard } from './FutterCard';

interface Props {
  match: RecipeMatch;
  lang: Lang;
  onPress: () => void;
}

export function RecipeCard({ match, lang, onPress }: Props) {
  const s = stringsFor(lang);
  const { recipe, missingRequired, missingButSubstitutable } = match;
  const total = recipe.prepMin + recipe.cookMin;

  const statusLine = (() => {
    if (missingRequired.length === 0 && missingButSubstitutable.length === 0) return s.youHaveEverything;
    if (missingRequired.length === 0) return s.substitutable;
    return s.missingCount(missingRequired.length);
  })();

  const cuisine = recipe.cuisine?.[lang];
  return (
    <FutterCard onPress={onPress} accessibilityLabel={recipe.title[lang]} padding="md">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={type.h2}>{recipe.title[lang]}</Text>
          {cuisine ? (
            <Text style={styles.cuisine}>
              {recipe.inspiredBy ? s.inspiredBy(cuisine) : cuisine}
            </Text>
          ) : null}
        </View>
      </View>

      <Text style={styles.desc} numberOfLines={2}>{recipe.description[lang]}</Text>

      <View style={styles.metaRow}>
        <MetaChip text={s.minutes(total)} />
        <MetaChip text={recipe.difficulty === 'easy' ? s.easy : s.medium} />
        <MetaChip
          text={statusLine}
          tone={
            missingRequired.length > 0 ? 'warn'
            : missingButSubstitutable.length > 0 ? 'sub'
            : 'ok'
          }
        />
      </View>
    </FutterCard>
  );
}

function MetaChip({ text, tone = 'plain' }: { text: string; tone?: 'plain' | 'ok' | 'warn' | 'sub' }) {
  return (
    <View style={[
      styles.chip,
      tone === 'ok' && styles.chipOk,
      tone === 'warn' && styles.chipWarn,
      tone === 'sub' && styles.chipSub,
    ]}>
      <Text style={[
        styles.chipText,
        tone === 'ok' && { color: color.ink },
        tone === 'warn' && { color: color.warnInk },
      ]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: space.sm },
  cuisine: { ...type.muted, marginTop: 2 },
  desc: { ...type.body, color: color.muted, marginBottom: space.md },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: color.divider,
    backgroundColor: color.paper,
  },
  chipOk: { backgroundColor: color.paper, borderColor: color.ink },
  chipWarn: { backgroundColor: color.warnBg, borderColor: 'transparent' },
  chipSub: { backgroundColor: color.paper, borderColor: color.divider },
  chipText: { fontSize: 13, fontWeight: '600', color: color.ink },
});
