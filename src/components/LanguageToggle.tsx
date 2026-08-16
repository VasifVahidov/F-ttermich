import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '@/state/AppState';
import { color } from '@/design/tokens';

export function LanguageToggle() {
  const { lang, setLang } = useAppState();
  const next = lang === 'de' ? 'en' : 'de';
  const label = lang === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln';
  return (
    <View pointerEvents="box-none" style={styles.shell}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => void setLang(next)}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.flag}>{lang === 'de' ? '🇩🇪' : '🇬🇧'}</Text>
        <Text style={styles.code}>{lang.toUpperCase()}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: 'absolute',
    top: 7,
    right: 12,
    zIndex: 50,
    elevation: 10,
  },
  button: {
    height: 34,
    minWidth: 58,
    paddingHorizontal: 9,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: color.ink,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  flag: { fontSize: 16, lineHeight: 20 },
  code: { color: color.ink, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
});
