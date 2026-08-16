import { Platform, StyleSheet, Text, View } from 'react-native';
import { color, type } from '@/design/tokens';

/**
 * Wordmark — kept as a text component with intentional letter-spacing.
 * The system font is used so the app runs without shipping any custom
 * TTF/OTF (spec §15). A dedicated SVG lockup can slot in later without
 * changing the API.
 */
export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="FütterMich">
      <Text style={[styles.text, { fontSize: size }]}>FütterMich</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  text: {
    ...type.title,
    color: color.ink,
    letterSpacing: -0.5,
    fontWeight: '800',
    fontFamily: Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined }),
  },
});
