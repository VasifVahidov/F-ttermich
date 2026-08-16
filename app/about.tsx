import { StyleSheet, Text, View } from 'react-native';
import { AppBackground } from '@/components/AppBackground';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FutterCard } from '@/components/FutterCard';
import { Wordmark } from '@/illustrations/Wordmark';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { space, type } from '@/design/tokens';

export default function AboutScreen() {
  const { lang } = useAppState();
  const s = stringsFor(lang);
  return (
    <AppBackground>
      <ScreenHeader title={s.aboutTitle} />
      <View style={styles.brand}><Wordmark size={32} /></View>
      <Text style={type.body}>{s.aboutBody}</Text>

      <FutterCard padding="md" style={{ marginTop: space.lg, gap: space.sm }}>
        <Text style={type.h2}>{s.aboutLicenses}</Text>
        <Text style={type.body}>{s.aboutLicensesBody}</Text>
      </FutterCard>

      <View style={styles.footer}>
        <Text style={type.muted}>{s.version} 0.1.0 · Apache-2.0</Text>
      </View>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  brand: { marginBottom: space.lg },
  footer: { marginTop: space.xl },
});
