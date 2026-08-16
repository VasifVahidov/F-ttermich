import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowBack } from '@/illustrations/icons';
import { color, radius, space, touch, type } from '@/design/tokens';

interface Props {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, onBack, right }: Props) {
  const handleBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <ArrowBack size={20} stroke={color.onCharcoal} />
      </Pressable>
      {title ? <Text style={styles.title} numberOfLines={2}>{title}</Text> : <View style={styles.title} />}
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    marginBottom: space.md,
  },
  back: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.md,
    backgroundColor: color.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  title: { flex: 1, ...type.h2, flexShrink: 1, lineHeight: 24 },
  right: { minWidth: touch.min, alignItems: 'flex-end' },
});
