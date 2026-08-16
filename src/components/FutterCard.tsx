import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';
import { color, radius, space } from '@/design/tokens';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: keyof typeof paddingMap;
  accessibilityLabel?: string;
}

const paddingMap = {
  sm: space.md,
  md: space.lg,
  lg: space.xl,
} as const;

export function FutterCard({ children, onPress, style, padding = 'md', accessibilityLabel }: Props) {
  const content = (
    <View style={[styles.card, { padding: paddingMap[padding] }, style]}>{children}</View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color.divider,
  },
  pressed: { opacity: 0.85 },
});
