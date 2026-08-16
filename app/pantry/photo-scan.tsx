import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { AppBottomNav } from '@/components/AppBottomNav';
import { useAppState } from '@/state/AppState';
import { color, type } from '@/design/tokens';
import { ArrowBack, Check } from '@/illustrations/icons';
import { getVisionInstallState, installVisionModel, PANTRY_VISION_MODEL, formatModelSize, type VisionInstallState } from '@/ai';

const handFont = Platform.select({ web: '"Trebuchet MS", "Comic Sans MS", sans-serif', default: undefined });

export default function PantryPhotoScanScreen() {
  const { lang } = useAppState();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [taking, setTaking] = useState(false);
  const [vision, setVision] = useState<VisionInstallState | null>(null);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { void getVisionInstallState().then(setVision); }, []);

  const download = async () => {
    setInstalling(true); setError(null); setProgress(0);
    try { setVision(await installVisionModel(setProgress)); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setInstalling(false); }
  };

  const capture = async () => {
    if (!camera.current || !ready || taking || !vision?.installed) return;
    setTaking(true); setError(null);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.72, skipProcessing: false });
      if (!photo?.uri) throw new Error(lang === 'de' ? 'Das Foto konnte nicht gespeichert werden.' : 'The photo could not be saved.');
      router.push({ pathname: '/pantry/photo-review', params: { uri: photo.uri } });
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); setTaking(false); }
  };

  return (
    <AppBackground bottomNav={<AppBottomNav active="pantry" />}>
      <View style={styles.topBar}>
        <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => router.canGoBack() ? router.back() : router.replace('/pantry')}><ArrowBack size={25} /></Pressable>
        <Text style={styles.offline}>{lang === 'de' ? '100 % lokal · kein Upload' : '100% local · no upload'}</Text>
      </View>
      <Text style={styles.title}>{lang === 'de' ? 'Vorrat fotografieren' : 'Scan your pantry'}</Text>
      <Text style={styles.subtitle}>{lang === 'de' ? 'Nimm mehrere Lebensmittel gleichzeitig ins Bild. Du prüfst die Erkennung danach, bevor etwas gespeichert wird.' : 'Put several foods in the same frame. You review everything before anything is saved.'}</Text>

      {!vision?.installed ? (
        <View style={styles.modelCard}>
          <View style={styles.modelBadge}><Text style={styles.modelBadgeText}>VISION · LOCAL</Text></View>
          <Text style={styles.modelTitle}>{lang === 'de' ? 'Kamera-KI einmalig laden' : 'Download camera AI once'}</Text>
          <Text style={styles.modelText}>{PANTRY_VISION_MODEL.description[lang]}</Text>
          <Text style={styles.modelMeta}>{PANTRY_VISION_MODEL.shortTitle} · {formatModelSize(PANTRY_VISION_MODEL.totalSizeBytes)}</Text>
          {installing ? <><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View><Text style={styles.progressText}>{Math.round(progress * 100)}%</Text></> : null}
          <Pressable disabled={installing} style={({ pressed }) => [styles.darkButton, installing && styles.disabled, pressed && styles.pressed]} onPress={() => void download()}>
            {installing ? <ActivityIndicator color={color.onCharcoal} /> : <Text style={styles.downloadGlyph}>↓</Text>}
            <Text style={styles.darkButtonText}>{installing ? (lang === 'de' ? 'Wird geladen …' : 'Downloading …') : (lang === 'de' ? 'Kamera-KI laden' : 'Download camera AI')}</Text>
          </Pressable>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : !permission ? (
        <View style={styles.permission}><ActivityIndicator /><Text style={styles.permissionText}>{lang === 'de' ? 'Kamera wird vorbereitet …' : 'Preparing camera …'}</Text></View>
      ) : !permission.granted ? (
        <View style={styles.permission}>
          <Text style={styles.permissionTitle}>{lang === 'de' ? 'Kamera erlauben' : 'Allow camera'}</Text>
          <Text style={styles.permissionText}>{lang === 'de' ? 'Das Foto bleibt auf deinem Gerät und wird nur vom lokalen Vision-Modell gelesen.' : 'The photo stays on your device and is only read by the local vision model.'}</Text>
          <Pressable style={({ pressed }) => [styles.darkButton, pressed && styles.pressed]} onPress={() => void requestPermission()}><Text style={styles.darkButtonText}>{lang === 'de' ? 'Kamera freigeben' : 'Allow camera'}</Text></Pressable>
        </View>
      ) : (
        <>
          <View style={styles.cameraCard}>
            <CameraView ref={camera} style={StyleSheet.absoluteFillObject} facing="back" onCameraReady={() => setReady(true)} />
            <View pointerEvents="none" style={styles.overlay}>
              <View style={styles.frame} />
              <Text style={styles.hint}>{lang === 'de' ? 'Mehrere Lebensmittel dürfen ins Bild' : 'Several foods can be in the frame'}</Text>
            </View>
          </View>
          <Pressable disabled={!ready || taking} style={({ pressed }) => [styles.capture, (!ready || taking) && styles.disabled, pressed && styles.pressed]} onPress={() => void capture()}>
            {taking ? <ActivityIndicator color={color.onCharcoal} /> : <Check size={23} stroke={color.onCharcoal} />}
            <Text style={styles.captureText}>{taking ? (lang === 'de' ? 'Foto wird vorbereitet …' : 'Preparing photo …') : (lang === 'de' ? 'Foto aufnehmen' : 'Take photo')}</Text>
          </Pressable>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </>
      )}
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  backButton: { width: 48, height: 48, borderWidth: 1.5, borderColor: color.ink, borderRadius: 15, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  offline: { ...type.muted, fontFamily: handFont, fontSize: 13 },
  title: { ...type.title, fontFamily: handFont, fontSize: 34, lineHeight: 40, marginTop: 14 },
  subtitle: { ...type.body, fontFamily: handFont, fontSize: 16, lineHeight: 23, marginTop: 6 },
  modelCard: { marginTop: 18, borderWidth: 1.6, borderColor: color.ink, borderRadius: 21, backgroundColor: color.surface, padding: 18 },
  modelBadge: { alignSelf: 'flex-start', backgroundColor: color.charcoal, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  modelBadgeText: { color: color.onCharcoal, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  modelTitle: { ...type.title, fontFamily: handFont, fontSize: 23, marginTop: 13 },
  modelText: { ...type.body, fontFamily: handFont, fontSize: 15, lineHeight: 22, marginTop: 7 },
  modelMeta: { ...type.muted, fontFamily: handFont, fontSize: 13, marginTop: 9 },
  progressTrack: { height: 8, borderRadius: 999, overflow: 'hidden', backgroundColor: color.paper, marginTop: 14 },
  progressFill: { height: '100%', backgroundColor: color.ink }, progressText: { ...type.muted, fontSize: 12, marginTop: 4 },
  darkButton: { minHeight: 52, backgroundColor: color.charcoal, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9, paddingHorizontal: 16, marginTop: 15 },
  darkButtonText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 17, fontWeight: '700' },
  downloadGlyph: { color: color.onCharcoal, fontSize: 22, fontWeight: '800' },
  permission: { minHeight: 240, marginTop: 18, borderWidth: 1.5, borderColor: color.divider, borderRadius: 20, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', padding: 24 },
  permissionTitle: { ...type.title, fontFamily: handFont, fontSize: 24 }, permissionText: { ...type.body, fontFamily: handFont, fontSize: 16, textAlign: 'center', lineHeight: 23, marginTop: 8 },
  cameraCard: { marginTop: 18, height: 430, borderRadius: 24, overflow: 'hidden', backgroundColor: color.charcoal, borderWidth: 1.6, borderColor: color.ink },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: 22 },
  frame: { width: '92%', height: '72%', borderWidth: 2.5, borderColor: color.onCharcoal, borderRadius: 24 },
  hint: { marginTop: 16, color: color.onCharcoal, backgroundColor: 'rgba(0,0,0,0.60)', borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7, fontFamily: handFont, fontSize: 14 },
  capture: { minHeight: 58, marginTop: 14, borderRadius: 18, backgroundColor: color.charcoal, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  captureText: { color: color.onCharcoal, fontFamily: handFont, fontSize: 19, fontWeight: '700' },
  error: { color: color.dangerInk, fontFamily: handFont, fontSize: 14, lineHeight: 20, marginTop: 10 }, disabled: { opacity: 0.45 }, pressed: { opacity: 0.78 },
});
