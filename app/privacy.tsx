import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import * as Clipboard from '@/hooks/clipboard';
import { AppBackground } from '@/components/AppBackground';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FutterButton } from '@/components/FutterButton';
import { FutterCard } from '@/components/FutterCard';
import { FutterDialog } from '@/components/FutterDialog';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { getStorage } from '@/storage';
import { color, radius, space, type } from '@/design/tokens';

export default function PrivacyScreen() {
  const { lang, eraseAll, reloadUserData } = useAppState();
  const s = stringsFor(lang);
  const [confirm, setConfirm] = useState(false);
  const [importText, setImportText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const doExport = async () => {
    const store = await getStorage();
    const snap = await store.exportSnapshot();
    await Clipboard.setString(JSON.stringify(snap, null, 2));
    setNotice(s.exportDone ?? 'Copied.');
  };

  const doImport = async () => {
    try {
      const parsed = JSON.parse(importText);
      const store = await getStorage();
      await store.importSnapshot(parsed);
      await reloadUserData();
      setNotice(s.importOk);
    } catch {
      setNotice(s.importFailed);
    }
  };

  return (
    <AppBackground>
      <ScreenHeader title={s.privacyTitle} />

      <FutterCard padding="md" style={styles.card}>
        <Text style={styles.h}>{s.privacyData}</Text>
        <Text style={type.body}>{s.privacyDetail}</Text>
        {s.privacyList.map((line) => (
          <Text key={line} style={styles.bullet}>• {line}</Text>
        ))}
      </FutterCard>

      <FutterCard padding="md" style={styles.card}>
        <Text style={styles.h}>{s.privacyInternet}</Text>
        <Text style={type.body}>{s.privacyInternetBody}</Text>
      </FutterCard>

      <FutterCard padding="md" style={styles.card}>
        <Text style={styles.h}>{s.exportTitle}</Text>
        <Text style={type.body}>{s.exportBody}</Text>
        <View style={{ marginTop: space.md }}>
          <FutterButton label={s.exportTitle} onPress={doExport} />
        </View>
      </FutterCard>

      <FutterCard padding="md" style={styles.card}>
        <Text style={styles.h}>{s.importTitle}</Text>
        <Text style={type.body}>{s.importBody}</Text>
        <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
          value={importText}
          onChangeText={setImportText}
          multiline
          placeholder="{ … }"
          placeholderTextColor={color.muted}
          style={styles.input}
        />
        <View style={{ marginTop: space.sm }}>
          <FutterButton label={s.importAction} onPress={doImport} variant="outline" />
        </View>
      </FutterCard>

      <View style={{ marginTop: space.lg }}>
        <FutterButton label={s.deleteAll} variant="outline" onPress={() => setConfirm(true)} />
      </View>

      <FutterDialog
        visible={confirm}
        onDismiss={() => setConfirm(false)}
        title={s.deleteAll}
        body={s.deleteAllConfirm}
        actions={
          <>
            <FutterButton label={s.cancel} variant="outline" onPress={() => setConfirm(false)} />
            <FutterButton label={s.deleteAll} onPress={async () => {
              await eraseAll();
              setConfirm(false);
              setNotice(s.deleteAllDone);
            }} />
          </>
        }
      />

      <FutterDialog
        visible={!!notice}
        onDismiss={() => setNotice(null)}
        title=""
        body={notice ?? ''}
        actions={<FutterButton label="OK" onPress={() => setNotice(null)} />}
      />
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: space.md, gap: space.sm },
  h: { ...type.h2 },
  bullet: { ...type.body },
  input: {
    ...type.body,
    color: color.ink,
    marginTop: space.sm,
    minHeight: 100,
    borderWidth: 1,
    borderColor: color.divider,
    borderRadius: radius.sm,
    padding: space.md,
    textAlignVertical: 'top',
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
