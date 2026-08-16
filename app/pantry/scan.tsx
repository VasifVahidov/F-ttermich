import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KEYBOARD_DONE_ACCESSORY_ID } from '@/components/KeyboardDoneAccessory';
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Chevron } from '@/illustrations/icons';
import { BarcodeFrameArt, ScanPotato } from '@/illustrations/BarcodeArt';
import { isValidGtin, normalizeBarcode } from '@/domain/barcode';

const handFont = Platform.select({
  web: '"Trebuchet MS", "Comic Sans MS", sans-serif',
  default: undefined,
});

export default function BarcodeScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [manualCode, setManualCode] = useState('');
  const [scanned, setScanned] = useState(false);
  const [focused, setFocused] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { barcodeProducts, barcodeMappings } = useAppState();

  useFocusEffect(useCallback(() => {
    setFocused(true);
    setScanned(false);
    return () => setFocused(false);
  }, []));

  const openReview = useCallback((raw: string) => {
    const code = normalizeBarcode(raw);
    if (!isValidGtin(code)) {
      setError('Bitte einen gültigen EAN-8-, UPC-A-, EAN-13- oder GTIN-14-Code eingeben.');
      setScanned(false);
      return;
    }
    setError(null);
    setScanned(true);
    router.push({ pathname: '/pantry/barcode-review', params: { code } });
  }, []);

  const onScanned = useCallback((result: BarcodeScanningResult) => {
    if (scanned) return;
    openReview(result.data);
  }, [openReview, scanned]);

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowBack size={25} />
        </Pressable>
        <Text style={styles.offlineLabel}>Offline-Suche · keine Cloud</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.title}>Barcode scannen</Text>
          <Text style={styles.subtitle}>Halte den Strichcode ruhig in den Rahmen. Der Code wird lokal gegen installierte Pakete und deine eigenen Zuordnungen geprüft.</Text>
        </View>
        <ScanPotato width={112} />
      </View>

      <View style={styles.cameraCard}>
        {!permission ? (
          <View style={styles.permissionBox}>
            <BarcodeFrameArt width={210} />
            <Text style={styles.permissionText}>Kameraberechtigung wird geprüft …</Text>
          </View>
        ) : permission.granted && focused ? (
          <View style={styles.cameraWrap}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
              onBarcodeScanned={scanned ? undefined : onScanned}
            />
            <View pointerEvents="none" style={styles.scanOverlay}>
              <View style={styles.scanWindow} />
              <Text style={styles.scanHint}>EAN / UPC in den Rahmen halten</Text>
            </View>
          </View>
        ) : (
          <View style={styles.permissionBox}>
            <BarcodeFrameArt width={210} />
            <Text style={styles.permissionTitle}>Kamera erlauben</Text>
            <Text style={styles.permissionText}>FütterMich braucht die Kamera nur zum Lesen des Barcodes. Es wird kein Bild hochgeladen.</Text>
            <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={() => void requestPermission()}>
              <Text style={styles.primaryButtonText}>Kamera freigeben</Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={styles.catalogCard}>
        <View>
          <Text style={styles.catalogTitle}>{barcodeProducts.length} Produkte aus Paketen</Text>
          <Text style={styles.catalogText}>{barcodeMappings.length} eigene Zuordnungen auf diesem Gerät</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.catalogButton, pressed && styles.pressed]} onPress={() => router.push('/packs')}>
          <Text style={styles.catalogButtonText}>Pakete</Text>
          <Chevron size={18} />
        </Pressable>
      </View>

      <View style={styles.manualCard}>
        <Text style={styles.manualTitle}>Code manuell eingeben</Text>
        <Text style={styles.manualText}>Praktisch im Web, bei beschädigten Etiketten oder zum Testen des Demo-Pakets.</Text>
        <View style={styles.manualRow}>
          <TextInput inputAccessoryViewID={KEYBOARD_DONE_ACCESSORY_ID}
            value={manualCode}
            onChangeText={(value) => { setManualCode(value); setError(null); }}
            onSubmitEditing={() => openReview(manualCode)}
            keyboardType="number-pad"
            placeholder="z. B. 2000000000015"
            placeholderTextColor={color.muted}
            style={styles.input}
          />
          <Pressable style={({ pressed }) => [styles.goButton, pressed && styles.pressed]} onPress={() => openReview(manualCode)}>
            <Chevron size={22} stroke={color.onCharcoal} />
          </Pressable>
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Pressable style={({ pressed }) => [styles.demoButton, pressed && styles.pressed]} onPress={() => { setManualCode('2000000000015'); setError(null); }}>
          <Text style={styles.demoButtonText}>Demo-Code einsetzen</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Unbekannter Barcode?</Text>
        <Text style={styles.infoText}>Du kannst ihn einmal einer vorhandenen Zutat zuordnen. Diese Zuordnung bleibt lokal gespeichert und funktioniert danach ohne Internet.</Text>
      </View>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  offlineLabel: { ...type.muted, fontFamily: handFont, fontSize: 13 },
  hero: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroCopy: { flex: 1, minWidth: 0 },
  title: { ...type.title, fontFamily: handFont, fontSize: 34, lineHeight: 39 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginTop: 6 },
  cameraCard: { marginTop: 14, borderWidth: 1.7, borderColor: color.ink, borderRadius: 22, backgroundColor: color.surface, overflow: 'hidden' },
  cameraWrap: { height: 360, backgroundColor: color.charcoal },
  scanOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  scanWindow: { width: '78%', height: 135, borderWidth: 3, borderColor: color.onCharcoal, borderRadius: 18, backgroundColor: 'transparent' },
  scanHint: { marginTop: 18, color: color.onCharcoal, backgroundColor: 'rgba(0,0,0,0.58)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, fontFamily: handFont, fontSize: 15 },
  permissionBox: { minHeight: 330, padding: 22, alignItems: 'center', justifyContent: 'center' },
  permissionTitle: { ...type.title, fontFamily: handFont, fontSize: 24, marginTop: -8 },
  permissionText: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 8, maxWidth: 440 },
  primaryButton: { marginTop: 18, minHeight: 52, borderRadius: 15, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  primaryButtonText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 18, fontWeight: '700' },
  catalogCard: { marginTop: 14, borderWidth: 1.5, borderColor: color.divider, borderRadius: 18, backgroundColor: color.surface, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  catalogTitle: { ...type.title, fontFamily: handFont, fontSize: 18 },
  catalogText: { ...type.muted, fontFamily: handFont, fontSize: 14, marginTop: 3 },
  catalogButton: { minHeight: 44, borderWidth: 1.4, borderColor: color.ink, borderRadius: 13, paddingHorizontal: 13, flexDirection: 'row', gap: 6, alignItems: 'center' },
  catalogButtonText: { ...type.body, fontFamily: handFont, fontSize: 15 },
  manualCard: { marginTop: 14, borderWidth: 1.7, borderColor: color.ink, borderRadius: 20, backgroundColor: color.surface, padding: 16 },
  manualTitle: { ...type.title, fontFamily: handFont, fontSize: 22 },
  manualText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 5 },
  manualRow: { flexDirection: 'row', alignItems: 'stretch', marginTop: 13 },
  input: { flex: 1, minWidth: 0, minHeight: 54, borderWidth: 1.5, borderColor: color.ink, borderTopLeftRadius: 15, borderBottomLeftRadius: 15, paddingHorizontal: 14, fontFamily: handFont, fontSize: 18, color: color.ink },
  goButton: { width: 58, borderTopRightRadius: 15, borderBottomRightRadius: 15, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center' },
  errorText: { color: color.dangerInk, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 8 },
  demoButton: { alignSelf: 'flex-start', marginTop: 10, borderBottomWidth: 1, borderColor: color.ink },
  demoButtonText: { ...type.body, fontFamily: handFont, fontSize: 14 },
  infoCard: { marginTop: 14, borderWidth: 1.4, borderColor: color.divider, borderRadius: 18, backgroundColor: color.warnBg, padding: 15 },
  infoTitle: { ...type.title, fontFamily: handFont, fontSize: 19 },
  infoText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 5 },
  pressed: { opacity: 0.82 },
});
