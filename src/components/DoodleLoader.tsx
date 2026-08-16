import { StyleSheet, Text, View } from 'react-native';
import { SleepyBlob } from '@/illustrations/mascots';
import { color, space, type } from '@/design/tokens';

interface Props {
  message?: string;
  hint?: string;
}

export function DoodleLoader({ message, hint }: Props) {
  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <SleepyBlob size={96} />
      {message ? <Text style={styles.msg}>{message}</Text> : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.md, padding: space.xl },
  msg: { ...type.h2 },
  hint: { ...type.muted, color: color.muted },
});
