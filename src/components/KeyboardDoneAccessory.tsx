import { InputAccessoryView, Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '@/state/AppState';
import { color } from '@/design/tokens';

/**
 * Shared iOS toolbar for keyboards that do not provide a native dismissal key
 * (notably number-pad and decimal-pad). TextInputs opt in with the exported ID.
 */
export const KEYBOARD_DONE_ACCESSORY_ID = 'fuettermich-keyboard-done';

export function KeyboardDoneAccessory() {
  const { lang } = useAppState();

  if (Platform.OS !== 'ios') return null;

  return (
    <InputAccessoryView nativeID={KEYBOARD_DONE_ACCESSORY_ID}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={lang === 'de' ? 'Tastatur schließen' : 'Dismiss keyboard'}
          onPress={() => Keyboard.dismiss()}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>{lang === 'de' ? 'Fertig' : 'Done'}</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.divider,
    backgroundColor: color.surface,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  button: {
    minHeight: 34,
    minWidth: 72,
    borderWidth: 1.2,
    borderColor: color.ink,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.paper,
  },
  buttonText: {
    color: color.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: { opacity: 0.68 },
});
