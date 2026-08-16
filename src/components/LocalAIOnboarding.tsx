import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import {
  RECOMMENDED_LOCAL_AI_MODEL,
  availableLocalAIStorageBytes,
  formatModelSize,
  getLocalAIInstallState,
  installLocalAIModel,
  markLocalAIFirstRunHandled,
} from '@/ai';

export function LocalAIOnboarding() {
  const { ready, lang } = useAppState();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    let alive = true;
    void getLocalAIInstallState().then((state) => {
      if (alive && !state.firstRunPromptHandled && !state.installedModelId) setVisible(true);
    });
    return () => { alive = false; };
  }, [ready]);

  const later = async () => {
    await markLocalAIFirstRunHandled();
    setVisible(false);
  };

  const install = async () => {
    setBusy(true);
    setError(null);
    try {
      const free = await availableLocalAIStorageBytes();
      // Keep headroom for the temporary download, app database, camera captures and OS.
      const required = RECOMMENDED_LOCAL_AI_MODEL.sizeBytes * 1.35;
      if (free != null && free < required) {
        throw new Error(lang === 'de'
          ? `Nicht genug freier Speicher. Bitte mindestens ${formatModelSize(required)} freimachen.`
          : `Not enough free storage. Please free at least ${formatModelSize(required)}.`);
      }
      await installLocalAIModel(RECOMMENDED_LOCAL_AI_MODEL.id, setProgress);
      setVisible(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => void later()}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.badge}><Text style={styles.badgeText}>AI · OFFLINE</Text></View>
          <Text style={styles.title}>{lang === 'de' ? 'FütterMich schlauer machen?' : 'Make FütterMich smarter?'}</Text>
          <Text style={styles.body}>{lang === 'de'
            ? 'Lade einmal ein kleines lokales Sprachmodell. Danach kann FütterMich freie Zutaten wie „Hähnchenbrust“, Tippfehler und gemischte Pantry-Eingaben besser verstehen — ohne deine Eingaben an einen Server zu schicken.'
            : 'Download a small local language model once. After that FütterMich can better understand free-form ingredients such as “chicken breast”, typos and mixed pantry input — without sending your input to a server.'}</Text>

          <View style={styles.modelRow}>
            <View style={styles.modelCopy}>
              <Text style={styles.modelTitle}>{RECOMMENDED_LOCAL_AI_MODEL.title}</Text>
              <Text style={styles.modelMeta}>{formatModelSize(RECOMMENDED_LOCAL_AI_MODEL.sizeBytes)} · {lang === 'de' ? 'empfohlen' : 'recommended'}</Text>
            </View>
            <Text style={styles.lock}>⌁</Text>
          </View>

          <Text style={styles.note}>{lang === 'de'
            ? 'Der Download ist optional. Die App funktioniert weiterhin ohne Modell; du kannst es später unter Downloads installieren oder entfernen.'
            : 'The download is optional. The app still works without it; you can install or remove it later from Downloads.'}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {busy && progress != null ? (
            <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
          ) : null}
          <Pressable disabled={busy} style={({ pressed }) => [styles.primary, pressed && styles.pressed, busy && styles.disabled]} onPress={() => void install()}>
            {busy ? <ActivityIndicator color={color.onCharcoal} /> : null}
            <Text style={styles.primaryText}>{busy ? (progress != null ? `${Math.round(progress * 100)}%` : (lang === 'de' ? 'Wird geladen …' : 'Downloading …')) : (lang === 'de' ? 'AI-Modell laden' : 'Download AI model')}</Text>
          </Pressable>
          {busy && progress != null ? (
            <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
          ) : null}
          <Pressable disabled={busy} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} onPress={() => void later()}>
            <Text style={styles.secondaryText}>{lang === 'de' ? 'Später' : 'Later'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(25,25,22,0.48)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 470, backgroundColor: color.surface, borderRadius: 24, borderWidth: 1.3, borderColor: color.divider, padding: 22 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#EDF4E7' },
  badgeText: { ...type.muted, color: '#356E29', fontWeight: '800', fontSize: 12 },
  title: { ...type.title, fontSize: 28, lineHeight: 34, marginTop: 12 },
  body: { ...type.body, fontSize: 16, lineHeight: 23, marginTop: 9 },
  modelRow: { marginTop: 18, borderRadius: 16, borderWidth: 1.2, borderColor: '#D5DEC9', backgroundColor: '#F3F7EF', padding: 15, flexDirection: 'row', alignItems: 'center' },
  modelCopy: { flex: 1 },
  modelTitle: { ...type.title, fontSize: 18 },
  modelMeta: { ...type.muted, marginTop: 3 },
  lock: { fontSize: 28, color: '#356E29' },
  note: { ...type.muted, fontSize: 14, lineHeight: 20, marginTop: 14 },
  error: { ...type.body, color: color.dangerInk, marginTop: 10 },
  progressTrack: { height: 7, borderRadius: 999, backgroundColor: '#E5E8E0', overflow: 'hidden', marginTop: 16 },
  progressFill: { height: '100%', backgroundColor: '#356E29' },
  primary: { minHeight: 52, borderRadius: 16, backgroundColor: '#356E29', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 18 },
  primaryText: { ...type.body, color: color.onCharcoal, fontWeight: '800', fontSize: 16 },
  secondary: { minHeight: 46, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  secondaryText: { ...type.body, fontWeight: '700' },
  pressed: { opacity: 0.84 },
  disabled: { opacity: 0.58 },
});
