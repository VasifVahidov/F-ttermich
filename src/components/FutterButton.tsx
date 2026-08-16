import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { color, radius, space, touch, type } from '@/design/tokens';

type Variant = 'primary' | 'outline' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
  small?: boolean;
}

export function FutterButton({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  accessibilityLabel,
  small,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        variant === 'primary' && styles.primary,
        variant === 'outline' && styles.outline,
        variant === 'ghost' && styles.ghost,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text
        style={[
          styles.label,
          small && styles.labelSmall,
          variant === 'primary' && styles.labelOnDark,
          (variant === 'outline' || variant === 'ghost') && styles.labelOnLight,
        ]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    maxWidth: '100%',
  },
  small: {
    minHeight: 36,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  primary: { backgroundColor: color.charcoal },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: color.ink,
  },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  icon: { marginRight: 2 },
  label: { ...type.button, textAlign: 'center', flexShrink: 1, lineHeight: 20 },
  labelSmall: { fontSize: 14 },
  labelOnDark: { color: color.onCharcoal },
  labelOnLight: { color: color.ink },
});
