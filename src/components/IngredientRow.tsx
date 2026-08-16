import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import type { Ingredient, Lang } from '@/domain/types';
import { color, space, touch, type } from '@/design/tokens';
import { IngredientIllustration } from '@/illustrations/ingredients';

interface Props {
  ingredient: Ingredient;
  lang: Lang;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}

export function IngredientRow({ ingredient, lang, subtitle, right, onPress }: Props) {
  const name = ingredient.names[lang]?.one ?? ingredient.id;
  const inner = (
    <View style={styles.row}>
      <View style={styles.icon}>
        <IngredientIllustration illustrationId={ingredient.illustrationId} name={name} size={40} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {subtitle ? <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  icon: { width: 44, alignItems: 'center' },
  body: { flex: 1 },
  right: { marginLeft: space.sm, flexShrink: 1, maxWidth: '48%' },
  name: { ...type.body, fontWeight: '600' },
  sub: { ...type.muted, marginTop: 2 },
  pressed: { opacity: 0.7 },
});
