import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { color, space } from '@/design/tokens';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Keep the original home-screen spacing and unconstrained width. */
  preserveLayout?: boolean;
}

/**
 * Shared responsive page shell.
 *
 * All pages get the same centered content width and mobile-safe gutters. The
 * home page keeps its own layout, while still benefiting from safe-area and
 * edge padding.
 */
export function AppBackground({ children, scroll = true, padded = true, preserveLayout = false }: Props) {
  const { width } = useWindowDimensions();
  const horizontalPadding = preserveLayout ? space.lg : width < 420 ? space.md : width < 760 ? space.lg : space.xl;
  const topPadding = preserveLayout ? space.md : width < 600 ? space.sm : space.md;

  const inner = padded ? (
    <View
      style={[
        styles.inner,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: topPadding,
          ...(preserveLayout ? {} : { maxWidth: 1180 }),
        },
      ]}
    >
      {children}
    </View>
  ) : (
    <>{children}</>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {inner}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{inner}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.paper },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: space.xxl, alignItems: 'center' },
  fill: { flex: 1 },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
});
