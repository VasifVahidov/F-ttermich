import { Keyboard, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { color, space } from '@/design/tokens';
import { KeyboardDoneAccessory } from '@/components/KeyboardDoneAccessory';
import { LanguageToggle } from '@/components/LanguageToggle';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Keep the original home-screen spacing and unconstrained width. */
  preserveLayout?: boolean;
  /**
   * Footer rendered outside the ScrollView so the main navigation stays
   * reachable instead of disappearing at the bottom of long pages.
   */
  bottomNav?: ReactNode;
}

/**
 * Shared responsive page shell.
 *
 * All pages get the same centered content width and mobile-safe gutters. The
 * home page keeps its own layout, while still benefiting from safe-area and
 * edge padding. Keyboard drag-dismissal is enabled across the app and iOS
 * number keyboards get a shared "Done" accessory.
 */
export function AppBackground({ children, scroll = true, padded = true, preserveLayout = false, bottomNav }: Props) {
  const { width } = useWindowDimensions();
  const horizontalPadding = preserveLayout ? space.lg : width < 420 ? space.md : width < 760 ? space.lg : space.xl;
  const topPadding = preserveLayout ? space.md : width < 600 ? space.sm : space.md;
  const maxWidth = preserveLayout ? undefined : 1180;

  const inner = padded ? (
    <View
      style={[
        styles.inner,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: topPadding,
          ...(maxWidth ? { maxWidth } : {}),
        },
      ]}
    >
      {children}
    </View>
  ) : (
    <>{children}</>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          onScrollBeginDrag={() => Keyboard.dismiss()}
          showsVerticalScrollIndicator={false}
        >
          {inner}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{inner}</View>
      )}

      {bottomNav ? (
        <View style={styles.footerShell}>
          <View
            style={[
              styles.footerInner,
              {
                paddingHorizontal: horizontalPadding,
                ...(maxWidth ? { maxWidth } : {}),
              },
            ]}
          >
            {bottomNav}
          </View>
        </View>
      ) : null}

      <LanguageToggle />
      <KeyboardDoneAccessory />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.paper },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: space.lg, alignItems: 'center' },
  fill: { flex: 1 },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  footerShell: {
    backgroundColor: color.paper,
    paddingTop: 7,
    paddingBottom: 2,
  },
  footerInner: {
    width: '100%',
    alignSelf: 'center',
  },
});
